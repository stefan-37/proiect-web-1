package routes

import (
	"encoding/json"
	"log"
	"net/http"
	"strconv"
)

func writeJSON(w http.ResponseWriter, status int, data any) {
	w.Header().Set("Content-type", "application/json")
	w.WriteHeader(status)
	if err := json.NewEncoder(w).Encode(data); err != nil {
		log.Printf("Failed to encode response: %v", err)
	}
}

func readId(r *http.Request) (int32, error) {
	id := r.PathValue("id")
	int_id, err := strconv.ParseInt(id, 10, 32)
	if err != nil {
		return 0, err
	}
	return int32(int_id), nil
}

func readOptionalInt(r *http.Request, name string) (int32, error) {
	var id int32
	if raw := r.URL.Query().Get(name); raw == "" {
		return 0, nil
	} else {
		n, err := strconv.ParseInt(raw, 10, 32)
		if err != nil {
			return 0, err
		}
		id = int32(n)
	}
	return id, nil
}

func readMean(r *http.Request) (float64, error) {
	var mean float64
	if raw := r.URL.Query().Get("mean"); raw == "" {
		return 0, nil
	} else {
		n, err := strconv.ParseFloat(raw, 64)
		if err != nil {
			return 0, err
		}
		mean = float64(n)
	}
	return mean, nil
}
