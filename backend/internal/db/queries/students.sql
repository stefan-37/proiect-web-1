-- name: CreateStudent :exec
INSERT INTO students (
    name,
	surname,
	math_grade,
	ro_grade,
	avg_5_8,
	year,
	additional_test,
	program_id
	) VALUES (
    $1, $2, $3, $4, $5, $6, $7, $8
    );
-- name: ListStudents :many
SELECT * FROM students
ORDER BY student_id;

-- name: GetStudent :one
SELECT * FROM students
WHERE student_id = $1;
