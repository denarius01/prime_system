CREATE TABLE medical_result_form_template (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    form_name TEXT,
    form_details JSONB NOT NULL DEFAULT CAST('{}' AS JSONB),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);