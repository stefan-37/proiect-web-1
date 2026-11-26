package routes

import (
	"backend/internal/db/sqlc"
	"log/slog"
	"net/http"
)

func Register(mux *http.ServeMux, queries *sqlc.Queries, logger *slog.Logger) {
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		w.WriteHeader(http.StatusOK)
		w.Write([]byte("Healthy"))
	})

	registerSchoolRoutes(mux, queries, logger)
	registerProgramRoutes(mux, queries, logger)
	registerSpecializationRoutes(mux, queries, logger)
}
