package routes

import "backend/internal/db/sqlc"

type schoolResponse struct {
	sqlc.School
	Programs []sqlc.ListProgramsRow `json:"programs"`
}
