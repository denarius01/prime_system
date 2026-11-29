CREATE TABLE test (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    medical_result_form_template_id BIGINT,
    test_name TEXT NOT NULL,
    department TEXT,
    price DECIMAL(10, 2),
    CONSTRAINT fk_medical_template FOREIGN KEY (medical_result_form_template_id) REFERENCES medical_result_form_template (id) ON DELETE SET NULL
);