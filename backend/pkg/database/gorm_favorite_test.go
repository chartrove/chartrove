package database

import (
	"testing"

	"github.com/google/uuid"
	"github.com/stretchr/testify/require"
)

func TestFavoriteScopeAndRemoval(t *testing.T) {
	db, _, contexts, users, _ := clinicalTestFixture(t)
	const kind, record = "Practitioner", "shared"
	a, b := uuid.NewString(), uuid.NewString()
	for i := range 2 {
		require.NoError(t, db.AddFavorite(contexts[i], users[i].ID.String(), a, kind, record))
	}
	ctx, owner := contexts[0], users[0].ID.String()
	exists, err := db.CheckFavoriteExists(ctx, owner, b, kind, record)
	require.NoError(t, err)
	require.False(t, exists)
	require.NoError(t, db.AddFavorite(ctx, owner, b, kind, record))
	require.NoError(t, db.RemoveFavorite(ctx, owner, a, kind, record))
	for i, want := range []string{b, a} {
		id := users[i].ID.String()
		rows, err := db.GetUserFavorites(contexts[i], id, kind)
		require.NoError(t, err)
		require.Len(t, rows, 1)
		require.Equal(t, want, rows[0].SourceID)
		exists, err := db.CheckFavoriteExists(contexts[i], id, want, kind, record)
		require.NoError(t, err)
		require.True(t, exists)
	}
	require.NoError(t, db.AddFavorite(ctx, owner, a, kind, record))
}
