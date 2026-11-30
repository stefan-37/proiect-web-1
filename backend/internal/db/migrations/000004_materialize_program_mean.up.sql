DROP VIEW IF EXISTS program_mean;

CREATE MATERIALIZED VIEW program_mean AS
SELECT p.*, COALESCE(AVG(s.mean_grade), 0)::double precision AS mean
FROM programs p
LEFT JOIN students s ON s.program_id = p.program_id
GROUP BY p.program_id;

CREATE UNIQUE INDEX idx_program_mean_program_id
    ON program_mean (program_id);
