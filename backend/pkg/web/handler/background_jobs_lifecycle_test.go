package handler

import (
	"context"
	"encoding/json"
	"errors"
	"testing"

	"github.com/fastenhealth/fasten-onprem/backend/pkg"
	"github.com/fastenhealth/fasten-onprem/backend/pkg/database"
	mock_database "github.com/fastenhealth/fasten-onprem/backend/pkg/database/mock"
	"github.com/fastenhealth/fasten-onprem/backend/pkg/models"
	sm "github.com/fastenhealth/fasten-sources/clients/models"
	"github.com/golang/mock/gomock"
	"github.com/google/uuid"
	"github.com/sirupsen/logrus"
	"github.com/stretchr/testify/require"
)

type syncResultClient struct {
	sm.SourceClient
	source sm.SourceCredential
}

func (c syncResultClient) GetSourceCredential() sm.SourceCredential { return c.source }

func TestBackgroundJobLifecycle(t *testing.T) {
	for _, scenario := range []string{"success", "sync failure", "no client", "no source", "already active", "creation failure"} {
		t.Run(scenario, func(t *testing.T) {
			db := mock_database.NewMockDatabaseRepository(gomock.NewController(t))
			src := &models.SourceCredential{}
			src.ID = uuid.New()
			logger := logrus.NewEntry(logrus.New())
			failure := errors.New("synthetic sync failure")
			job := models.NewSyncBackgroundJob(*src)
			job.ID = uuid.New()
			ctx := gomock.Any()
			if scenario == "already active" {
				src.LatestBackgroundJob = job
			} else if scenario == "creation failure" {
				db.EXPECT().CreateBackgroundJob(ctx, gomock.Any()).Return(failure)
			} else {
				db.EXPECT().CreateBackgroundJob(ctx, gomock.Any()).Do(func(_ context.Context, j *models.BackgroundJob) { j.ID = job.ID })
				db.EXPECT().UpdateSource(ctx, src).Times(2)
				db.EXPECT().GetBackgroundJob(ctx, job.ID.String()).Return(job, nil)
				db.EXPECT().UpdateBackgroundJob(ctx, job)
			}
			called := false
			_, err := BackgroundJobSyncResourcesWrapper(t.Context(), logger, db, src, func(c context.Context, _ *logrus.Entry, _ database.DatabaseRepository, s *models.SourceCredential) (sm.SourceClient, sm.UpsertSummary, error) {
				called = true
				require.Equal(t, job.ID.String(), c.Value(pkg.ContextKeyTypeBackgroundJobID))
				require.Equal(t, &job.ID, s.LatestBackgroundJobID)
				switch scenario {
				case "sync failure":
					return nil, sm.UpsertSummary{}, failure
				case "no client":
					return nil, sm.UpsertSummary{}, nil
				case "no source":
					return syncResultClient{}, sm.UpsertSummary{}, nil
				default:
					return syncResultClient{source: s}, sm.UpsertSummary{}, nil
				}
			})
			if scenario == "already active" || scenario == "creation failure" {
				require.Error(t, err)
				require.False(t, called)
				return
			}
			require.True(t, called)
			require.Nil(t, src.LatestBackgroundJobID)
			require.Nil(t, job.LockedTime)
			require.NotNil(t, job.DoneTime)
			if scenario == "success" {
				require.NoError(t, err)
				require.Equal(t, pkg.BackgroundJobStatusDone, job.JobStatus)
				return
			}
			require.Error(t, err)
			require.Equal(t, pkg.BackgroundJobStatusFailed, job.JobStatus)
			var data models.BackgroundJobSyncData
			require.NoError(t, json.Unmarshal(job.Data, &data))
			require.Equal(t, src.ID, data.SourceID)
			require.Equal(t, err.Error(), data.ErrorData["final"])
		})
	}
}

func TestSyncFailurePreservesCheckpoint(t *testing.T) {
	job := &models.BackgroundJob{Data: []byte(`{"checkpoint_data":{"page":5},"error_data":{"earlier":"retry"}}`)}
	require.NoError(t, recordSyncFailure(job, errors.New("stopped")))
	var data models.BackgroundJobSyncData
	require.NoError(t, json.Unmarshal(job.Data, &data))
	require.Equal(t, float64(5), data.CheckpointData["page"])
	require.Equal(t, "retry", data.ErrorData["earlier"])
	require.Equal(t, "stopped", data.ErrorData["final"])
	job.Data = []byte("{")
	require.Error(t, recordSyncFailure(job, errors.New("stopped")))
	require.Equal(t, "{", string(job.Data))
}
