CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100),
    email VARCHAR(100) UNIQUE,
    phone VARCHAR(20),
    password VARCHAR(255),
    role VARCHAR(20)
);

CREATE TABLE crimes (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    case_id VARCHAR(30),
    type VARCHAR(50),
    location VARCHAR(100),
    description TEXT,
    status VARCHAR(20),
    reporter_email VARCHAR(100),
    date_time DATETIME
);
