-- Builds the five homestay tables from the CSV files in this folder.
-- Run it from the course folder:  duckdb homestay.duckdb -f data/load.sql
-- Safe to run again: every table is replaced.

CREATE OR REPLACE TABLE cities (
    id INTEGER,
    name VARCHAR,
    region VARCHAR
);
COPY cities FROM 'data/cities.csv' (HEADER);

CREATE OR REPLACE TABLE users (
    id INTEGER,
    name VARCHAR,
    email VARCHAR,
    phone VARCHAR,
    home_city VARCHAR,
    signed_up_on DATE,
    referred_by INTEGER
);
COPY users FROM 'data/users.csv' (HEADER);

CREATE OR REPLACE TABLE listings (
    id INTEGER,
    host_id INTEGER,
    city_id INTEGER,
    title VARCHAR,
    price_per_night DECIMAL(10, 2),
    max_guests INTEGER,
    is_active BOOLEAN
);
COPY listings FROM 'data/listings.csv' (HEADER);

CREATE OR REPLACE TABLE bookings (
    id INTEGER,
    user_id INTEGER,
    listing_id INTEGER,
    created_at TIMESTAMP,
    check_in DATE,
    check_out DATE,
    guests INTEGER,
    status VARCHAR,
    rating INTEGER
);
COPY bookings FROM 'data/bookings.csv' (HEADER);

CREATE OR REPLACE TABLE payments (
    id INTEGER,
    booking_id INTEGER,
    amount DECIMAL(10, 2),
    method VARCHAR,
    status VARCHAR,
    created_at TIMESTAMP
);
COPY payments FROM 'data/payments.csv' (HEADER);
