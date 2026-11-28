-- name: CreateSchool :exec
INSERT INTO schools (name, city) VALUES ($1, $2);

-- name: ListSchools :many
SELECT * FROM schools
ORDER BY school_id;

-- name: GetSchool :one
SELECT * FROM schools
WHERE school_id = $1;

-- name: GetSchoolsByCityAndSpecialization :many
SELECT DISTINCT s.*
FROM schools s
LEFT JOIN programs p ON p.school_id = s.school_id
WHERE s.city ILIKE CONCAT('%', $1::text, '%') AND
    ($2::int = 0 OR p.specialization_id = $2) AND
   s.name ILIKE CONCAT('%', $3::text, '%')
ORDER BY s.school_id;

-- name: GetCities :many
SELECT DISTINCT city FROM schools
ORDER BY city;
