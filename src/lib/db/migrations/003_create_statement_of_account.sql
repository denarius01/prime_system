CREATE TYPE soa_status AS ENUM('draft', 'final');

CREATE TABLE statement_of_account (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    category TEXT NOT NULL, -- categorized the SOA if OPD or Medical Mission
    age TEXT NOT NULL,
    date_of_soa DATE NOT NULL,
    status soa_status NOT NULL DEFAULT 'draft',
    CONSTRAINT fk_patient FOREIGN KEY (patient_id) REFERENCES patient (id) ON DELETE SET NULL
);

CREATE INDEX idx_dos_category ON statement_of_account (date_of_soa, category);