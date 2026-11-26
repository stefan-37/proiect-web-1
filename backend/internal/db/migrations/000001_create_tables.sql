CREATE TABLE IF NOT EXISTS schools (
    school_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS specializations (
    specialization_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS programs (
    program_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    teaching_language VARCHAR(100) NOT NULL,

    school_id INT NOT NULL REFERENCES schools(school_id),
    specialization_id INT NOT NULL REFERENCES specializations(specialization_id)
);

CREATE TABLE IF NOT EXISTS students (
    student_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    surname VARCHAR(100) NOT NULL,
    math_grade decimal(4, 2) NOT NULL,
    ro_grade decimal(4, 2) NOT NULL,
    avg_5_8 decimal(4,2) NOT NULL,
    mean_grade decimal(4,2) generated always as ((math_grade * 4 + ro_grade * 4 + avg_5_8 * 2) / 10) stored,
    year INT NOT NULL,
    additional_test boolean NOT NULL DEFAULT false,

    program_id INT NOT NULL REFERENCES programs(program_id)
);
