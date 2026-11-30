CREATE INDEX IF NOT EXISTS idx_students_program_year
    ON students (program_id, year) INCLUDE (mean_grade);
