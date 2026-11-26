package routes

import (
	"backend/internal/db/sqlc"
	"errors"
	"log/slog"
	"net/http"

	"github.com/jackc/pgx/v5"
)

type specializationHandler struct {
	queries *sqlc.Queries
	logger  *slog.Logger
}

func registerSpecializationRoutes(mux *http.ServeMux, queries *sqlc.Queries, logger *slog.Logger) {
	h := &specializationHandler{queries: queries, logger: logger}
	mux.HandleFunc("GET /specializations", h.list)
	mux.HandleFunc("GET /specializations/{id}", h.getByID)
}

func (h *specializationHandler) list(w http.ResponseWriter, r *http.Request) {
	h.logger.Info("Fetching specializations")
	specializations, err := h.queries.ListSpecializations(r.Context())
	if err != nil {
		h.logger.Error("Failed to fetch specializations", "error", err)
		http.Error(w, "Failed to fetch specializations", http.StatusInternalServerError)
		return
	}
	if specializations == nil {
		specializations = []sqlc.Specialization{}
	}
	h.logger.Info("Fetched specializations", "count", len(specializations))
	writeJSON(w, http.StatusOK, specializations)
}

func (h *specializationHandler) getByID(w http.ResponseWriter, r *http.Request) {
	id, err := readId(r)
	if err != nil {
		http.Error(w, "Invalid specialization ID", http.StatusBadRequest)
		return
	}

	specialization, err := h.queries.GetSpecialization(r.Context(), id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			http.Error(w, "Specialization not found", http.StatusNotFound)
			return
		}
		h.logger.Error("Failed to fetch specialization", "id", id, "error", err)
		http.Error(w, "Failed to fetch specialization", http.StatusInternalServerError)
		return
	}

	writeJSON(w, http.StatusOK, specialization)
}
