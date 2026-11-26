package routes

import (
	"backend/internal/db/sqlc"
	"errors"
	"log/slog"
	"net/http"

	"github.com/jackc/pgx/v5"
)

type programHandler struct {
	queries *sqlc.Queries
	logger  *slog.Logger
}

func registerProgramRoutes(mux *http.ServeMux, queries *sqlc.Queries, logger *slog.Logger) {
	h := &programHandler{queries: queries, logger: logger}
	mux.HandleFunc("GET /programs", h.list)
	mux.HandleFunc("GET /programs/{id}", h.getByID)
}

func (h *programHandler) list(w http.ResponseWriter, r *http.Request) {
	h.logger.Info("Fetching programs")
	programs, err := h.queries.ListPrograms(r.Context())
	if err != nil {
		h.logger.Error("Failed to fetch programs", "error", err)
		http.Error(w, "Failed to fetch programs", http.StatusInternalServerError)
		return
	}
	if programs == nil {
		programs = []sqlc.ListProgramsRow{}
	}
	writeJSON(w, http.StatusOK, programs)
}

func (h *programHandler) getByID(w http.ResponseWriter, r *http.Request) {
	id, err := readId(r)
	if err != nil {
		http.Error(w, "Invalid program ID", http.StatusBadRequest)
		return
	}

	program, err := h.queries.GetProgram(r.Context(), id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			http.Error(w, "Program not found", http.StatusNotFound)
			return
		}
		h.logger.Error("Failed to fetch program", "id", id, "error", err)
		http.Error(w, "Failed to fetch program", http.StatusInternalServerError)
		return
	}

	writeJSON(w, http.StatusOK, program)
}
