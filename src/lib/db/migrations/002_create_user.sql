CREATE TYPE access_role AS ENUM('admin, staff, owner');

CREATE TABLE person (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username TEXT NOT NULL CHECK (BTRIM(username) != ''),
    email_address TEXT NOT NULL UNIQUE CHECK (email ~* '^\S+@\S+\.\S+$'),
    password_hash TEXT NOT NULL,
    role access_role NOT NULL,
    license_no TEXT,
    position TEXT, -- position of the staff/owner or their titular position
    is_active BOOLEAN
);
