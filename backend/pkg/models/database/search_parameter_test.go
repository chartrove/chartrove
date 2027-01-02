package database

import (
	"encoding/json"
	"fmt"
	"reflect"
	"testing"
	"time"

	"github.com/dop251/goja"
	"github.com/stretchr/testify/require"
	"gorm.io/datatypes"
)

func TestGeneratedResourceSearchContracts(t *testing.T) {
	for _, kind := range GetAllowedResourceTypes() {
		t.Run(kind, func(t *testing.T) {
			model, err := NewFhirResourceModelByType(kind)
			require.NoError(t, err)
			rows, err := NewFhirResourceModelSliceByType(kind)
			require.NoError(t, err)
			require.Equal(t, reflect.TypeOf(model).Elem(), reflect.TypeOf(rows).Elem())
			table, err := GetTableNameByResourceType(kind)
			require.NoError(t, err)
			require.Equal(t, table, model.(interface{ TableName() string }).TableName())
			require.NotEmpty(t, model.GetSearchParameters())
			require.Error(t, model.PopulateAndExtractSearchParameters(json.RawMessage("{")))
			raw := json.RawMessage(fmt.Sprintf(`{"resourceType":%q,"id":"synthetic"}`, kind))
			require.NoError(t, model.PopulateAndExtractSearchParameters(raw))
			require.Equal(t, datatypes.JSON(raw), model.GetResourceRaw())
		})
	}
}

func TestSearchParameterConversion(t *testing.T) {
	vm := goja.New()
	var date *time.Time
	for _, input := range []string{"2024-02-29T12:30:00Z", "2024-02-29", "2024-02", "2024"} {
		date = nil
		extractSearchParameter(vm, &date, fmt.Sprintf("%q", input))
		require.NotNil(t, date)
		require.Equal(t, input, date.Format(time.RFC3339)[:len(input)])
	}
	for _, expr := range []string{"undefined", "missingVariable", "'2023-02-29'"} {
		previous := date
		extractSearchParameter(vm, &date, expr)
		require.Same(t, previous, date)
	}
	var number float64
	extractSearchParameter(vm, &number, "1.25")
	require.Equal(t, 1.25, number)
	var text string
	extractSearchParameter(vm, &text, "'urn:synthetic'")
	require.Equal(t, "urn:synthetic", text)
	var data datatypes.JSON
	extractSearchParameter(vm, &data, `'[{"code":"synthetic"}]'`)
	require.JSONEq(t, `[{"code":"synthetic"}]`, string(data))
}
