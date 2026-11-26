-- name: CreateSpecialization :exec
INSERT INTO specializations (name, description) VALUES ($1, $2);

-- name: ListSpecializations :many
SELECT * FROM specializations
ORDER BY specialization_id;

-- name: GetSpecialization :one
SELECT * FROM specializations
WHERE specialization_id = $1;
