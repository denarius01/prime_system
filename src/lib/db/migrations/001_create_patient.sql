CREATE TYPE biological_sex AS ENUM('male', 'female');

CREATE TABLE patient (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name TEXT NOT NULL CHECK (BTRIM(first_name) != ''),
    middle_name TEXT,
    last_name TEXT NOT NULL CHECK (BTRIM(last_name) != ''),
    suffix VARCHAR(7),
    birthday DATE,
    sex biological_sex NOT NULL,
    age SMALLINT,
    phone_number VARCHAR(13),
    house_number TEXT,
    street TEXT,
    village TEXT,
    barangay TEXT,
    municipality TEXT,
    city TEXT,
    province TEXT
);

CREATE INDEX idx_patient_name ON patient (
    lower(last_name) text_pattern_ops,
    lower(first_name) text_pattern_ops
);