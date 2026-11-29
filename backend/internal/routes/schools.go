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
	mux.HandleFunc("GET /schools/{id}/yearly-means", h.getYearlyMeans)
	mux.HandleFunc("GET /schools/cities", h.getCities)
}

func (h *schoolHandler) list(w http.ResponseWriter, r *http.Request) {
	city := strings.TrimSpace(r.URL.Query().Get("city"))
	specializationID, err := readOptionalInt(r, "specialization_id")
	if err != nil {
		http.Error(w, "Invalid specialization ID", http.StatusBadRequest)
		return
	}
	mean, err := readMean(r)
	if err != nil {
		http.Error(w, "Invalid mean", http.StatusBadRequest)
		return
	}
	name := strings.TrimSpace(r.URL.Query().Get("name"))

	offset, err := readOptionalInt(r, "offset")
	if err != nil {
		http.Error(w, "Invalid offset", http.StatusBadRequest)
		return
	}
	limit, err := readOptionalInt(r, "limit")
	if err != nil {
		http.Error(w, "Invalid limit", http.StatusBadRequest)
		return
	}

	if offset < 0 {
		http.Error(w, "Invalid offset", http.StatusBadRequest)
		return
	}
	if limit == 0 {
		limit = 12
	} else if limit < 0 {
		http.Error(w, "Invalid limit", http.StatusBadRequest)
		return
	} else if limit > 50 {
		limit = 50
	}

	h.logger.Info("Searching schools",
		"city", city,
		"specialization_id", specializationID,
		"name", name,
		"mean", mean,
		"offset", offset,
		"limit", limit,
		"offset", offset,
	 	"limit", limit,
	)

	schools, err := h.queries.GetSchoolsByCityAndSpecialization(r.Context(), sqlc.GetSchoolsByCityAndSpecializationParams{
		City:             city,
		SpecializationID: specializationID,
		Name:             name,
		Mean:             mean,
		PageOffset:       offset,
		PageLimit:        limit,
	})
	if err != nil {
		h.logger.Error("Failed to fetch schools", "error", err)
		http.Error(w, "Failed to fetch schools", http.StatusInternalServerError)
		return
	}

	if len(schools) == 0 {
		writeJSON(w, http.StatusOK, paginatedSchoolResponse{Items: []schoolResponse{}})
		return
	}

	ids := make([]int32, 0, len(schools))
	for _, s := range schools {
		ids = append(ids, s.SchoolID)
	}
	programs, err := h.queries.ListProgramsBySchoolIDs(r.Context(), ids)
	if err != nil {
		h.logger.Error("Failed to fetch programs", "error", err)
		http.Error(w, "Failed to fetch programs", http.StatusInternalServerError)
		return
	}

	bySchool := make(map[int32][]sqlc.ProgramMean, len(schools))
	for _, p := range programs {
		if specializationID != 0 && p.SpecializationID != specializationID {
			continue
		}
		if mean != 0 && p.Mean > mean {
			continue
		}
		bySchool[p.SchoolID] = append(bySchool[p.SchoolID], p)
	}

	res := make([]schoolResponse, 0, len(schools))
	for _, s := range schools {
		progs := bySchool[s.SchoolID]
		if progs == nil {
			progs = []sqlc.ProgramMean{}
		}
		res = append(res, schoolResponse{
			School:   sqlc.School{SchoolID: s.SchoolID, Name: s.Name, City: s.City},
			Programs: progs,
		})
	}

	total := schools[0].TotalCount
	var nextOffset *int32
	if int64(offset)+int64(len(schools)) < total {
		n := offset + int32(len(schools))
		nextOffset = &n
	}

	h.logger.Info("Fetched schools", "count", len(res), "total", total)
	writeJSON(w, http.StatusOK, paginatedSchoolResponse{
		Items:      res,
		Total:      total,
		NextOffset: nextOffset,
	})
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

	if rows == nil {
		rows = []sqlc.ProgramMean{}
	}

	writeJSON(w, http.StatusOK, schoolResponse{
		School:   school,
		Programs: rows,
	})
}

func (h *schoolHandler) getYearlyMeans(w http.ResponseWriter, r *http.Request) {
	id, err := readId(r)
	if err != nil {
		http.Error(w, "Invalid school ID", http.StatusBadRequest)
		return
	}

	h.logger.Info("Fetching yearly means by school ID", "school_id", id)
	means, err := h.queries.ListYearlyMeansBySchool(r.Context(), id)
	if err != nil {
		h.logger.Error("Failed to fetch yearly means", "school_id", id, "error", err)
		http.Error(w, "Failed to fetch yearly means", http.StatusInternalServerError)
		return
	}
	if means == nil {
		means = []sqlc.ListYearlyMeansBySchoolRow{}
	}
	writeJSON(w, http.StatusOK, means)
}

func (h *schoolHandler) getCities(w http.ResponseWriter, r *http.Request) {
	h.logger.Info("Fetching cities")
	cities, err := h.queries.GetCities(r.Context())
	if err != nil {
		h.logger.Error("Failed to fetch cities", "error", err)
		http.Error(w, "Failed to fetch cities", http.StatusInternalServerError)
		return
	}
	if cities == nil {
		cities = []string{}
	}
	writeJSON(w, http.StatusOK, cities)
}
