package handler

import (
	"encoding/json"
	"errors"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/fastenhealth/fasten-onprem/backend/pkg"
	"github.com/fastenhealth/fasten-onprem/backend/pkg/config"
	mock_database "github.com/fastenhealth/fasten-onprem/backend/pkg/database/mock"
	"github.com/fastenhealth/fasten-onprem/backend/pkg/models"
	"github.com/gin-gonic/gin"
	"github.com/golang/mock/gomock"
	"github.com/google/go-github/v93/github"
	"github.com/google/uuid"
	"github.com/sirupsen/logrus"
	"github.com/stretchr/testify/require"
)

func TestDashboardReadAndValidation(t *testing.T) {
	cfg, err := config.Create()
	require.NoError(t, err)
	root := t.TempDir()
	cfg.Set("cache.location", root)
	db := mock_database.NewMockDatabaseRepository(gomock.NewController(t))
	user := &models.User{}
	user.ID = uuid.New()
	request := func(handler gin.HandlerFunc, body string, status int) []map[string]any {
		t.Helper()
		w := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(w)
		c.Set(pkg.ContextKeyTypeLogger, logrus.NewEntry(logrus.New()))
		c.Set(pkg.ContextKeyTypeConfig, cfg)
		c.Set(pkg.ContextKeyTypeDatabase, db)
		c.Request = httptest.NewRequest("POST", "/", strings.NewReader(body))
		handler(c)
		require.Equal(t, status, w.Code, w.Body.String())
		var result struct {
			Success bool
			Data    []map[string]any
		}
		require.NoError(t, json.Unmarshal(w.Body.Bytes(), &result))
		require.Equal(t, status == 200, result.Success)
		return result.Data
	}
	request(AddDashboardLocation, "{", 400)
	request(AddDashboardLocation, `{"location":" "}`, 400)
	ctx := gomock.Any()
	offline := errors.New("offline")
	db.EXPECT().LoadUserSettings(ctx).Return(nil, offline)
	request(GetDashboard, "", 500)
	db.EXPECT().LoadUserSettings(ctx).Return(&models.UserSettings{}, nil).Times(2)
	db.EXPECT().GetCurrentUser(ctx).Return(nil, offline)
	request(GetDashboard, "", 500)
	db.EXPECT().GetCurrentUser(ctx).Return(user, nil).Times(4)
	require.NotEmpty(t, request(GetDashboard, "", 200))
	custom := &models.UserSettings{DashboardLocations: []string{"synthetic"}}
	db.EXPECT().LoadUserSettings(ctx).Return(custom, nil).Times(3)
	require.Empty(t, request(GetDashboard, "", 200))
	dir := filepath.Join(root, user.ID.String(), "dashboard")
	require.NoError(t, os.Mkdir(filepath.Join(dir, "nested"), 0700))
	file := filepath.Join(dir, "custom.json")
	require.NoError(t, os.WriteFile(file, []byte(`{"title":"Local"}`), 0600))
	require.Equal(t, []map[string]any{{"title": "Local"}}, request(GetDashboard, "", 200))
	require.NoError(t, os.WriteFile(file, []byte("{"), 0600))
	request(GetDashboard, "", 500)
}

func TestDashboardFileSelection(t *testing.T) {
	const document = `{"title":"Test"}`
	file := github.GistFile{Content: github.Ptr(document)}
	for _, tc := range []struct {
		name  string
		files map[github.GistFilename]github.GistFile
		valid bool
	}{
		{"empty", nil, false},
		{"only file", map[github.GistFilename]github.GistFile{"test.json": file}, true},
		{"multiple files", map[github.GistFilename]github.GistFile{"dashboard.json": file, "README": {}}, true},
		{"ambiguous", map[github.GistFilename]github.GistFile{"test.json": file, "README": {}}, false},
	} {
		t.Run(tc.name, func(t *testing.T) {
			content, err := dashboardContent(tc.files)
			if !tc.valid {
				require.Error(t, err)
				return
			}
			require.NoError(t, err)
			require.Equal(t, document, content)
		})
	}
}
