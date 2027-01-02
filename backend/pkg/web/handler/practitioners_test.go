package handler

import (
	"encoding/json"
	"errors"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/fastenhealth/fasten-onprem/backend/pkg"
	mock_database "github.com/fastenhealth/fasten-onprem/backend/pkg/database/mock"
	"github.com/fastenhealth/fasten-onprem/backend/pkg/models"
	"github.com/gin-gonic/gin"
	"github.com/golang/mock/gomock"
	"github.com/google/uuid"
	"github.com/sirupsen/logrus"
	"github.com/stretchr/testify/require"
)

func TestPractitionerRequests(t *testing.T) {
	db := mock_database.NewMockDatabaseRepository(gomock.NewController(t))
	user := &models.User{}
	user.ID = uuid.New()
	request := func(handler gin.HandlerFunc, body string, status int) {
		t.Helper()
		w := httptest.NewRecorder()
		c, _ := gin.CreateTestContext(w)
		c.Set(pkg.ContextKeyTypeLogger, logrus.NewEntry(logrus.New()))
		c.Set(pkg.ContextKeyTypeDatabase, db)
		c.Request = httptest.NewRequest("POST", "/", strings.NewReader(body))
		c.Params = gin.Params{{Key: "practitionerId", Value: "p1"}}
		handler(c)
		require.Equal(t, status, w.Code, w.Body.String())
		var result struct{ Success *bool }
		require.NoError(t, json.Unmarshal(w.Body.Bytes(), &result))
		require.NotNil(t, result.Success)
		require.Equal(t, status == 200, *result.Success)
	}
	for _, body := range []string{"{", `{"resource":{"resourceType":"Observation"}}`, `{"resource":{"resourceType":"Practitioner"}}`, `{"resource":{"resourceType":"Practitioner","id":" "}}`} {
		request(CreatePractitioner, body, 400)
	}
	for _, handler := range []gin.HandlerFunc{AddPractitionerToFavorites, RemovePractitionerFromFavorites} {
		request(handler, "{}", 400)
		request(handler, `{"source_id":"s1","resource_type":"Observation","resource_id":"p1"}`, 400)
	}
	anyCtx := gomock.Any()
	db.EXPECT().GetCurrentUser(anyCtx).Return(user, nil).Times(6)
	db.EXPECT().CreateSource(anyCtx, gomock.Any()).Return(nil)
	db.EXPECT().UpsertRawResource(anyCtx, gomock.Any(), gomock.Any()).Return(true, nil)
	request(CreatePractitioner, `{"resource":{"resourceType":"Practitioner","id":"p1","name":[{"text":"Synthetic"}]}}`, 200)
	const favorite = `{"source_id":"s1","resource_type":"Practitioner","resource_id":"p1"}`
	id := user.ID.String()
	db.EXPECT().CheckFavoriteExists(anyCtx, id, "s1", "Practitioner", "p1").Return(false, nil)
	db.EXPECT().AddFavorite(anyCtx, id, "s1", "Practitioner", "p1").Return(nil)
	request(AddPractitionerToFavorites, favorite, 200)
	db.EXPECT().CheckFavoriteExists(anyCtx, id, "s1", "Practitioner", "p1").Return(true, nil)
	request(AddPractitionerToFavorites, favorite, 200)
	db.EXPECT().CheckFavoriteExists(anyCtx, id, "s1", "Practitioner", "p1").Return(false, errors.New("offline"))
	request(AddPractitionerToFavorites, favorite, 500)
	db.EXPECT().RemoveFavorite(anyCtx, id, "s1", "Practitioner", "p1").Return(nil)
	request(RemovePractitionerFromFavorites, favorite, 200)
	db.EXPECT().GetUserFavorites(anyCtx, id, "Practitioner").Return([]models.Favorite{}, nil)
	request(GetUserFavoritePractitioners, "", 200)
	db.EXPECT().FindPractitionerEncounters(anyCtx, "p1").Return([]models.ResourceBase{}, nil)
	request(GetPractitionerEncounterHistory, "", 200)
	offline := errors.New("offline")
	db.EXPECT().FindPractitionerEncounters(anyCtx, "p1").Return(nil, offline)
	request(GetPractitionerEncounterHistory, "", 500)
	for _, handler := range []gin.HandlerFunc{AddPractitionerToFavorites, RemovePractitionerFromFavorites, GetUserFavoritePractitioners} {
		db.EXPECT().GetCurrentUser(anyCtx).Return(nil, offline)
		request(handler, favorite, 500)
	}
	const valid = `{"resource":{"resourceType":"Practitioner","id":"p1"}}`
	db.EXPECT().GetCurrentUser(anyCtx).Return(nil, offline)
	request(CreatePractitioner, valid, 500)
	db.EXPECT().GetCurrentUser(anyCtx).Return(user, nil).Times(5)
	db.EXPECT().CreateSource(anyCtx, gomock.Any()).Return(offline)
	request(CreatePractitioner, valid, 500)
	db.EXPECT().CreateSource(anyCtx, gomock.Any()).Return(nil)
	db.EXPECT().UpsertRawResource(anyCtx, gomock.Any(), gomock.Any()).Return(false, offline)
	request(CreatePractitioner, valid, 500)
	db.EXPECT().CheckFavoriteExists(anyCtx, id, "s1", "Practitioner", "p1").Return(false, nil)
	db.EXPECT().AddFavorite(anyCtx, id, "s1", "Practitioner", "p1").Return(offline)
	request(AddPractitionerToFavorites, favorite, 500)
	db.EXPECT().RemoveFavorite(anyCtx, id, "s1", "Practitioner", "p1").Return(offline)
	request(RemovePractitionerFromFavorites, favorite, 500)
	db.EXPECT().GetUserFavorites(anyCtx, id, "Practitioner").Return(nil, offline)
	request(GetUserFavoritePractitioners, "", 500)

}

func TestPractitionerTitles(t *testing.T) {
	for _, tc := range []struct {
		name any
		want string
	}{
		{"Synthetic", "Synthetic"},
		{[]any{"malformed"}, "Fallback"},
		{[]any{map[string]any{"text": "Full", "family": "Family"}}, "Full"},
		{[]any{map[string]any{"family": "Family", "given": []any{"First"}}}, "Family, First"},
		{[]any{map[string]any{"family": "Family"}}, "Family"},
		{nil, "Fallback"},
	} {
		require.Equal(t, tc.want, extractPractitionerSortTitle(map[string]any{"name": tc.name, "full_name": "Fallback"}))
	}
}
