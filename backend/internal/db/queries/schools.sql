-- name: CreateSchool :exec
INSERT INTO schools (name, city) VALUES ($1, $2);

-- name: ListSchools :many
SELECT * FROM schools
ORDER BY school_id;

-- name: GetSchool :one
SELECT * FROM schools
WHERE school_id = $1;
