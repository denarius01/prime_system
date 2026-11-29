CREATE TYPE verified_by_higher_authority AS ENUM('SHERYL L. RONAS');

CREATE TABLE medical_result_form (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    soa_id BIGINT NOT NULL,
    template_id BIGINT NOT NULL,
    result_data JSONB NOT NULL DEFAULT CAST('{}' AS JSONB),
    performed_by_id BIGINT,
    validated_by_id BIGINT,
    verified_by verified_by_higher_authority NOT NULL,
    updated_by_id BIGINT,
    CONSTRAINT fk_soa FOREIGN KEY (soa_id) REFERENCES statement_of_account (id),
    CONSTRAINT fk_template FOREIGN KEY (template_id) REFERENCES medical_result_form_template (id),
    CONSTRAINT fk_performed_by_person FOREIGN KEY (performed_by_id) REFERENCES person (id),
    CONSTRAINT fk_validated_by_person FOREIGN KEY (validated_by_id) REFERENCES person (id),
    CONSTRAINT fk_updated_by_person FOREIGN KEY (updated_by_id) REFERENCES person (id)
);
