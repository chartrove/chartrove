package database

import (
	"encoding/json"
	"time"

	"github.com/dop251/goja"
	"gorm.io/datatypes"
)

func beginSearch(raw json.RawMessage) (*goja.Runtime, func(), error) {
	var resource map[string]any
	if err := json.Unmarshal(raw, &resource); err != nil {
		return nil, nil, err
	}
	return acquireSearchRuntime(resource)
}

// A missing or invalid result leaves the model's existing field intact.
func extractSearchParameter[T datatypes.JSON | *time.Time | string | float64](vm *goja.Runtime, field *T, expression string) {
	value, err := vm.RunString(expression)
	if err != nil || value.String() == "undefined" {
		return
	}
	switch target := any(field).(type) {
	case *datatypes.JSON:
		*target = datatypes.JSON(value.String())
	case *string:
		*target = value.String()
	case *float64:
		*target = value.ToFloat()
	case **time.Time:
		for _, layout := range []string{time.RFC3339, time.DateOnly, "2006-01", "2006"} {
			if parsed, err := time.Parse(layout, value.String()); err == nil {
				*target = &parsed
				return
			}
		}
	}
}
