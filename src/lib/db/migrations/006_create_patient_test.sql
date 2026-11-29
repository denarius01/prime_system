CREATE TABLE patient_test (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    soa_id BIGINT NOT NULL,
    test_id BIGINT NOT NULL,
    price DECIMAL(10, 2),
    CONSTRAINT fk_soa FOREIGN KEY (soa_id) REFERENCES statement_of_account (id),
    CONSTRAINT fk_test FOREIGN KEY (test_id) REFERENCES test (id)
);