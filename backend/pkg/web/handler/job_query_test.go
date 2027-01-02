package handler

import (
	"errors"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/fastenhealth/fasten-onprem/backend/pkg"
	mock_database "github.com/fastenhealth/fasten-onprem/backend/pkg/database/mock"
	"github.com/fastenhealth/fasten-onprem/backend/pkg/models"
	"github.com/gin-gonic/gin"
	"github.com/golang/mock/gomock"
	"github.com/sirupsen/logrus"
	"github.com/stretchr/testify/require"
)

func TestJobQueryAndClientErrors(t *testing.T) {
	db := mock_database.NewMockDatabaseRepository(gomock.NewController(t))
	call := func(handler gin.HandlerFunc, url, body string, code int) {
		t.Helper()
		w := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(w)
		c.Set(pkg.ContextKeyTypeLogger, logrus.NewEntry(logrus.New()))
		c.Set(pkg.ContextKeyTypeDatabase, db)
		method := "GET"
		if body != "" {
			method = "POST"
		}
		c.Request = httptest.NewRequest(method, url, strings.NewReader(body))
		handler(c)
		require.Equal(t, code, w.Code, w.Body.String())
	}
	ctx := gomock.Any()
	for _, query := range []string{"?limit=bad", "?page=bad", "?limit=-2", "?page=-1", "?limit=100&page=9223372036854775807"} {
		call(ListBackgroundJobs, "/jobs"+query, "", 400)
	}
	kind, status := pkg.BackgroundJobType("sync"), pkg.BackgroundJobStatus("done")
	db.EXPECT().ListBackgroundJobs(ctx, models.BackgroundJobQueryOptions{Limit: 10, Offset: 20, JobType: &kind, Status: &status}).Return([]models.BackgroundJob{}, nil)
	call(ListBackgroundJobs, "/jobs?limit=10&page=2&jobType=sync&status=done", "", 200)
	db.EXPECT().ListBackgroundJobs(ctx, models.BackgroundJobQueryOptions{Limit: pkg.ResourceListPageSize}).Return(nil, errors.New("offline"))
	call(ListBackgroundJobs, "/jobs?limit=0", "", 500)
	call(CreateBackgroundJobError, "/jobs/error", "{", 400)
	db.EXPECT().CreateBackgroundJob(ctx, gomock.Any()).Return(errors.New("offline"))
	call(CreateBackgroundJobError, "/jobs/error", "{}", 500)
}
