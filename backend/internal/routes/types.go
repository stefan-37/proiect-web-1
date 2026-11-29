package routes

import "backend/internal/db/sqlc"

type schoolResponse struct {
	sqlc.School
	Programs []sqlc.ProgramMean `json:"programs"`
}

type paginatedSchoolResponse struct {
	Items      []schoolResponse `json:"items"`
	Total      int64            `json:"total"`
	NextOffset *int32           `json:"next_offset"`
}
