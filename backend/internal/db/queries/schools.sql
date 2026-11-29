-- name: CreateSchool :exec
INSERT INTO schools (name, city) VALUES ($1, $2);

-- name: ListSchools :many
SELECT * FROM schools
ORDER BY school_id;

-- name: GetSchool :one
SELECT * FROM schools
WHERE school_id = $1;

-- name: GetSchoolsByCityAndSpecialization :many
SELECT DISTINCT s.*, COUNT(*) OVER() as total_count
FROM schools s
WHERE s.city ILIKE '%' || sqlc.arg(city)::text || '%'
      AND s.name ILIKE '%' || sqlc.arg(name)::text || '%'
      AND (
        (sqlc.arg(specialization_id)::int = 0 AND sqlc.arg(mean)::float8 = 0)
        OR EXISTS (
            SELECT 1 FROM program_mean p
            WHERE p.school_id = s.school_id
                AND (sqlc.arg(specialization_id)::int = 0 OR p.specialization_id = sqlc.arg(specialization_id))
                AND (sqlc.arg(mean)::float8 = 0 OR p.mean <= sqlc.arg(mean))
                )
	)
ORDER BY s.school_id
LIMIT sqlc.arg(page_limit) OFFSET sqlc.arg(page_offset);

-- name: GetCities :many
SELECT DISTINCT city FROM schools
ORDER BY city;
