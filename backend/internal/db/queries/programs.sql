-- name: CreateProgram :exec
INSERT INTO programs(
    name,
    teaching_language,
    school_id,
    specialization_id
    ) VALUES (
    $1, $2, $3, $4
);

-- name: ListPrograms :many
SELECT p.*,
    AVG(s.mean_grade) AS mean
FROM programs p
LEFT JOIN students s ON s.program_id = p.program_id
GROUP BY p.program_id
ORDER BY p.program_id;

-- name: ListProgramsBySchool :many
SELECT p.*,
    AVG(s.mean_grade) AS mean
FROM programs p
LEFT JOIN students s ON s.program_id = p.program_id
WHERE p.school_id = $1
GROUP BY p.program_id
ORDER BY p.program_id;

-- name: ListYearlyMeansBySchool :many
SELECT
p.school_id,
p.program_id,
p.name,
st.year,
AVG(st.mean_grade) AS mean
FROM programs p
JOIN students st ON st.program_id = p.program_id
WHERE p.school_id = $1
GROUP BY p.program_id, st.year
ORDER BY p.program_id, st.year;

-- name: GetProgram :one
SELECT p.*,
    AVG(s.mean_grade) AS mean
FROM programs p
LEFT JOIN students s ON s.program_id = p.program_id
WHERE p.program_id = $1
GROUP BY p.program_id;
