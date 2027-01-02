package handler

import (
	"context"
	"encoding/json"
	"fmt"
	"github.com/fastenhealth/fasten-onprem/backend/pkg"
	"github.com/fastenhealth/fasten-onprem/backend/pkg/database"
	"github.com/fastenhealth/fasten-onprem/backend/pkg/models"
	"github.com/fastenhealth/fasten-onprem/backend/pkg/web/middleware"
	sourceModels "github.com/fastenhealth/fasten-sources/clients/models"
	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
	"github.com/sirupsen/logrus"
	"math"
	"net/http"
	"strconv"
	"time"
)

// This function is used to sync resources from a source (via a callback function). The BackgroundJobSyncResourcesWrapper contains the logic for registering the background job tracking the sync.
func BackgroundJobSyncResources(
	parentContext context.Context,
	logger *logrus.Entry,
	databaseRepo database.DatabaseRepository,
	sourceCred *models.SourceCredential,
) (sourceModels.UpsertSummary, error) {
	return BackgroundJobSyncResourcesWrapper(
		parentContext,
		logger,
		databaseRepo,
		sourceCred,
		func(
			syncContext context.Context,
			syncLogger *logrus.Entry,
			syncRepo database.DatabaseRepository,
			syncSource *models.SourceCredential,
		) (sourceModels.SourceClient, sourceModels.UpsertSummary, error) {
			// after creating the client, we should do a bulk import
			sourceClient, err := models.NewProviderSourceClient(syncSource.LighthouseEnvType, syncContext, syncLogger, syncSource)
			if err != nil {
				resultErr := fmt.Errorf("an error occurred while initializing hub client using source credential: %w", err)
				syncLogger.Errorln(resultErr)
				return nil, sourceModels.UpsertSummary{}, resultErr
			}

			summary, err := sourceClient.SyncAll(syncRepo)
			if err != nil {
				resultErr := fmt.Errorf("an error occurred while bulk importing resources from source: %w", err)
				syncLogger.Errorln(resultErr)
				return sourceClient, summary, resultErr
			}
			return sourceClient, summary, nil
		})
}

// BackgroundJobSyncResourcesWrapper runs synchronously so callers receive the import result after finalization.
func BackgroundJobSyncResourcesWrapper(
	parentContext context.Context,
	logger *logrus.Entry,
	databaseRepo database.DatabaseRepository,
	sourceCred *models.SourceCredential,
	callbackFn func(
		syncContext context.Context,
		syncLogger *logrus.Entry,
		syncRepo database.DatabaseRepository,
		syncSource *models.SourceCredential,
	) (sourceModels.SourceClient, sourceModels.UpsertSummary, error),
) (sourceModels.UpsertSummary, error) {
	if sourceCred == nil {
		return sourceModels.UpsertSummary{}, fmt.Errorf("sync requires a source")
	}
	if sourceCred.LatestBackgroundJob != nil && sourceCred.LatestBackgroundJob.JobStatus == pkg.BackgroundJobStatusLocked {
		return sourceModels.UpsertSummary{}, fmt.Errorf("sync operation already in progress, cannot continue")
	}
	job := models.NewSyncBackgroundJob(*sourceCred)
	if err := databaseRepo.CreateBackgroundJob(parentContext, job); err != nil {
		return sourceModels.UpsertSummary{}, fmt.Errorf("an error occurred while creating background job: %w", err)
	}
	ctx := CreateBackgroundJobContext(parentContext, job.ID.String())
	sourceCred.LatestBackgroundJobID = &job.ID
	if err := databaseRepo.UpdateSource(ctx, sourceCred); err != nil {
		logger.Warn("Could not register sync job on source", err)
	}

	// A callback that exits without returning must never be recorded as successful.
	resultErr := fmt.Errorf("sync interrupted")
	defer func() {
		finalizeSync(ctx, logger, databaseRepo, sourceCred, job, resultErr)
	}()
	client, summary, err := callbackFn(ctx, logger, databaseRepo, sourceCred)
	if err != nil {
		resultErr = err
		return summary, err
	}
	if client == nil {
		resultErr = fmt.Errorf("sync returned no source client")
		return summary, resultErr
	}
	updated, ok := client.GetSourceCredential().(*models.SourceCredential)
	if !ok || updated == nil {
		resultErr = fmt.Errorf("sync returned an invalid source credential")
		return summary, resultErr
	}
	sourceCred = updated
	resultErr = nil
	return summary, nil
}

func finalizeSync(ctx context.Context, logger *logrus.Entry, repo database.DatabaseRepository, source *models.SourceCredential, job *models.BackgroundJob, resultErr error) {
	source.LatestBackgroundJobID = nil
	if err := repo.UpdateSource(ctx, source); err != nil {
		logger.Errorln("Could not save source after sync", err)
	}
	// Use the latest checkpoint when the worker has persisted progress.
	if latest, err := repo.GetBackgroundJob(ctx, job.ID.String()); err == nil && latest != nil {
		job = latest
	}
	job.JobStatus = pkg.BackgroundJobStatusDone
	if resultErr != nil {
		job.JobStatus = pkg.BackgroundJobStatusFailed
		if err := recordSyncFailure(job, resultErr); err != nil {
			logger.Errorln("Could not record sync failure details", err)
		}
	}
	now := time.Now()
	job.DoneTime = &now
	job.LockedTime = nil
	if err := repo.UpdateBackgroundJob(ctx, job); err != nil {
		logger.Errorln("Could not finalize sync job", err)
	}
}

func recordSyncFailure(job *models.BackgroundJob, cause error) error {
	var data models.BackgroundJobSyncData
	if len(job.Data) > 0 {
		if err := json.Unmarshal(job.Data, &data); err != nil {
			return err
		}
	}
	if data.ErrorData == nil {
		data.ErrorData = make(map[string]any)
	}
	data.ErrorData["final"] = cause.Error()
	encoded, err := json.Marshal(data)
	if err == nil {
		job.Data = encoded
	}
	return err
}

// Handlers

func jobQueryNumber(value string) (int, error) {
	if value == "" {
		return 0, nil
	}
	return strconv.Atoi(value)
}

func ListBackgroundJobs(c *gin.Context) {
	logger := c.MustGet(pkg.ContextKeyTypeLogger).(*logrus.Entry)
	databaseRepo := c.MustGet(pkg.ContextKeyTypeDatabase).(database.DatabaseRepository)

	limit, limitErr := jobQueryNumber(c.Query("limit"))
	page, pageErr := jobQueryNumber(c.Query("page"))
	if limit == 0 {
		limit = pkg.ResourceListPageSize
	}
	if limitErr != nil || pageErr != nil || limit < 0 || page < 0 || page > math.MaxInt/limit {
		c.JSON(http.StatusBadRequest, gin.H{"success": false, "error": "invalid pagination"})
		return
	}
	backgroundJobQueryOptions := models.BackgroundJobQueryOptions{Limit: limit, Offset: page * limit}
	if len(c.Query("jobType")) > 0 {
		jobType := pkg.BackgroundJobType(c.Query("jobType"))
		backgroundJobQueryOptions.JobType = &jobType
	}
	if len(c.Query("status")) > 0 {
		status := pkg.BackgroundJobStatus(c.Query("status"))
		backgroundJobQueryOptions.Status = &status
	}

	backgroundJobs, err := databaseRepo.ListBackgroundJobs(middleware.AuthenticatedRequestContext(c), backgroundJobQueryOptions)

	if err != nil {
		logger.Errorln("An error occurred while retrieving resources", err)
		c.JSON(http.StatusInternalServerError, gin.H{"success": false})
		return
	}

	c.JSON(http.StatusOK, gin.H{"success": true, "data": backgroundJobs})
}

// CreateBackgroundJobError this function is used to store error data related to a Source/Provider connection operation that fails in the client-side
// - client errors occur when the OAuth provider sends back an error message (error, error_description query string parameters) or when the code -> access token swap results in an error.
// - server side errors occur for a number of reasons (unable to initialize client, unable to store crednetial in db, unable to sync 1 or more FHIR resources from a patient's medical record)
func CreateBackgroundJobError(c *gin.Context) {

	logger := c.MustGet(pkg.ContextKeyTypeLogger).(*logrus.Entry)
	databaseRepo := c.MustGet(pkg.ContextKeyTypeDatabase).(database.DatabaseRepository)

	var payload models.BackgroundJobSyncData
	if err := c.ShouldBindJSON(&payload); err != nil {
		logger.Errorln("An error occurred while parsing error data", err)
		c.JSON(http.StatusBadRequest, gin.H{"success": false})
		return
	}

	//override the job type to be an error
	errJsonData, err := json.MarshalIndent(payload, "", "  ")
	if err != nil {
		logger.Errorln("An error occurred re-encoding error data", err)
		c.JSON(http.StatusInternalServerError, gin.H{"success": false})
		return
	}
	now := time.Now()
	backgroundJob := models.BackgroundJob{
		JobType:    pkg.BackgroundJobTypeSync,
		JobStatus:  pkg.BackgroundJobStatusFailed,
		DoneTime:   &now,
		LockedTime: &now,
		Data:       errJsonData,
	}

	err = databaseRepo.CreateBackgroundJob(middleware.AuthenticatedRequestContext(c), &backgroundJob)
	if err != nil {
		logger.Errorln("An error occurred while creating background job to store client-side error data", err)
		c.JSON(http.StatusInternalServerError, gin.H{"success": false})
		return
	}
	c.JSON(http.StatusOK, gin.H{"success": true})
}

// Utilities

func GetBackgroundContext(ginContext *gin.Context) context.Context {
	ctx := context.WithValue(context.Background(), pkg.ContextKeyTypeAuthUsername, ginContext.GetString(pkg.ContextKeyTypeAuthUsername))
	// Detached work inherits the verified identity, not just a reusable name.
	// A missing/invalid UUID deliberately becomes uuid.Nil so repository access
	// fails closed instead of taking the trusted username-only internal path.
	bound, _ := ginContext.Get(pkg.ContextKeyTypeAuthUserID)
	id, _ := bound.(uuid.UUID)
	return context.WithValue(ctx, pkg.ContextKeyTypeAuthUserID, id)
}

func CreateBackgroundJobContext(parentContext context.Context, backgroundJobId string) context.Context {
	return context.WithValue(parentContext, pkg.ContextKeyTypeBackgroundJobID, backgroundJobId)
}
