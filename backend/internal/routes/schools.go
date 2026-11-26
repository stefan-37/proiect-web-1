package routes

import (
	"backend/internal/db/sqlc"
	"errors"
	"log/slog"
	"net/http"
	"strings"

	"github.com/jackc/pgx/v5"
)

type schoolHandler struct {
	queries *sqlc.Queries
	logger  *slog.Logger
}

func registerSchoolRoutes(mux *http.ServeMux, queries *sqlc.Queries, logger *slog.Logger) {
	h := &schoolHandler{queries: queries, logger: logger}
	mux.HandleFunc("GET /schools", h.list)
	mux.HandleFunc("GET /schools/{id}", h.getByID)
}

func (h *schoolHandler) list(w http.ResponseWriter, r *http.Request) {
	name := strings.TrimSpace(r.URL.Query().Get("name"))
	specializationID, err := readOptionalId(r, "specialization_id")
	if err != nil {
		http.Error(w, "Invalid specialization ID", http.StatusBadRequest)
		return
	}
	var schools []sqlc.School
	if name != "" || specializationID != 0 {
		h.logger.Info("Searching schools by name", "name", name)
		schools, err = h.queries.GetSchoolsByNameAndSpecialization(r.Context(), sqlc.GetSchoolsByNameAndSpecializationParams{
			Column1: name,
			Column2: specializationID,
		})
	} else {
		h.logger.Info("Fetching schools")
		schools, err = h.queries.ListSchools(r.Context())
	}
	if err != nil {
		h.logger.Error("Failed to fetch schools", "error", err)
		http.Error(w, "Failed to fetch schools", http.StatusInternalServerError)
		return
	}

	programs, err := h.queries.ListPrograms(r.Context())
	if err != nil {
		h.logger.Error("Failed to fetch programs", "error", err)
		http.Error(w, "Failed to fetch programs", http.StatusInternalServerError)
		return
	}

	bySchool := make(map[int32][]sqlc.ListProgramsRow, len(schools))
	for _, p := range programs {
		bySchool[p.SchoolID] = append(bySchool[p.SchoolID], p)
	}

	res := make([]schoolResponse, 0, len(schools))
	for _, s := range schools {
		progs := bySchool[s.SchoolID]
		if progs == nil {
			progs = []sqlc.ListProgramsRow{}
		}
		res = append(res, schoolResponse{School: s, Programs: progs})
	}

	h.logger.Info("Fetched schools", "count", len(res))
	writeJSON(w, http.StatusOK, res)
}

func (h *schoolHandler) getByID(w http.ResponseWriter, r *http.Request) {
	h.logger.Info("Fetching school by ID")
	id, err := readId(r)
	if err != nil {
		http.Error(w, "Invalid school ID", http.StatusBadRequest)
		return
	}

	school, err := h.queries.GetSchool(r.Context(), id)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			http.Error(w, "School not found", http.StatusNotFound)
			return
		}
		h.logger.Error("Failed to fetch school", "id", id, "error", err)
		http.Error(w, "Failed to fetch school", http.StatusInternalServerError)
		return
	}

	rows, err := h.queries.ListProgramsBySchool(r.Context(), id)
	if err != nil {
		h.logger.Error("Failed to fetch programs for school", "id", id, "error", err)
		http.Error(w, "Failed to fetch programs", http.StatusInternalServerError)
		return
	}

	progs := make([]sqlc.ListProgramsRow, len(rows))
	for i, p := range rows {
		progs[i] = sqlc.ListProgramsRow(p)
	}

	writeJSON(w, http.StatusOK, schoolResponse{
		School:   school,
		Programs: progs,
	})
}
