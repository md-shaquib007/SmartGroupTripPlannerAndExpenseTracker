-- TripSync Database Schema
-- MySQL 8+

CREATE DATABASE IF NOT EXISTS tripsync CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE tripsync;

-- Users
CREATE TABLE users (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    phone           VARCHAR(20),
    avatar_url      VARCHAR(500),
    email_verified  BOOLEAN DEFAULT FALSE,
    reset_token     VARCHAR(100),
    reset_token_expires DATETIME,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Trips
CREATE TABLE trips (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(200) NOT NULL,
    destination     VARCHAR(200) NOT NULL,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    budget          DECIMAL(12, 2) NOT NULL DEFAULT 0,
    currency        VARCHAR(10) DEFAULT 'INR',
    max_members     INT NOT NULL DEFAULT 20,
    description     TEXT,
    invite_code     VARCHAR(20) NOT NULL UNIQUE,
    leader_id       BIGINT NOT NULL,
    status          ENUM('PLANNING', 'ACTIVE', 'COMPLETED', 'ARCHIVED') DEFAULT 'PLANNING',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (leader_id) REFERENCES users(id) ON DELETE RESTRICT
);

-- Trip Members
CREATE TABLE trip_members (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id         BIGINT NOT NULL,
    user_id         BIGINT NOT NULL,
    role            ENUM('LEADER', 'CO_LEADER', 'MEMBER') DEFAULT 'MEMBER',
    joined_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_trip_user (trip_id, user_id),
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Expenses
CREATE TABLE expenses (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id         BIGINT NOT NULL,
    title           VARCHAR(200) NOT NULL,
    amount          DECIMAL(12, 2) NOT NULL,
    category        ENUM('FOOD', 'FUEL', 'HOTEL', 'SHOPPING', 'TICKETS', 'TOLL', 'MEDICAL', 'MISCELLANEOUS') NOT NULL,
    paid_by         BIGINT NOT NULL,
    expense_date    DATE NOT NULL,
    notes           TEXT,
    receipt_url     VARCHAR(500),
    created_by      BIGINT NOT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (paid_by) REFERENCES users(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
);

-- Expense Splits
CREATE TABLE expense_splits (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    expense_id      BIGINT NOT NULL,
    user_id         BIGINT NOT NULL,
    share_amount    DECIMAL(12, 2) NOT NULL,
    FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_expense_user (expense_id, user_id)
);

-- Itineraries (day-wise)
CREATE TABLE itineraries (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id         BIGINT NOT NULL,
    day_number      INT NOT NULL,
    title           VARCHAR(200),
    itinerary_date  DATE,
    UNIQUE KEY uk_trip_day (trip_id, day_number),
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

-- Itinerary Items
CREATE TABLE itinerary_items (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    itinerary_id    BIGINT NOT NULL,
    title           VARCHAR(200) NOT NULL,
    description     TEXT,
    start_time      TIME,
    end_time        TIME,
    location        VARCHAR(200),
    sort_order      INT DEFAULT 0,
    status          ENUM('APPROVED', 'SUGGESTED', 'REJECTED') DEFAULT 'APPROVED',
    suggested_by    BIGINT,
    FOREIGN KEY (itinerary_id) REFERENCES itineraries(id) ON DELETE CASCADE,
    FOREIGN KEY (suggested_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Checklist Items
CREATE TABLE checklist_items (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id         BIGINT NOT NULL,
    item_name       VARCHAR(200) NOT NULL,
    category        VARCHAR(50),
    created_by      BIGINT NOT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE RESTRICT
);

-- Checklist Assignments (who is bringing what)
CREATE TABLE checklist_assignments (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    checklist_item_id BIGINT NOT NULL,
    user_id         BIGINT NOT NULL,
    status          ENUM('BRINGING', 'NOT_BRINGING') NOT NULL,
    UNIQUE KEY uk_item_user (checklist_item_id, user_id),
    FOREIGN KEY (checklist_item_id) REFERENCES checklist_items(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Trusted Contacts
CREATE TABLE trusted_contacts (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id         BIGINT NOT NULL,
    name            VARCHAR(100) NOT NULL,
    email           VARCHAR(150),
    phone           VARCHAR(20) NOT NULL,
    relationship    VARCHAR(50),
    access_token    VARCHAR(100) NOT NULL UNIQUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

-- Emergency Information
CREATE TABLE emergency_information (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id         BIGINT NOT NULL UNIQUE,
    hotel_details   TEXT,
    vehicle_details TEXT,
    driver_contact  VARCHAR(50),
    leader_contact  VARCHAR(50),
    emergency_numbers TEXT,
    live_location_url VARCHAR(500),
    medical_info    TEXT,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

-- Memories
CREATE TABLE memories (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id         BIGINT NOT NULL,
    user_id         BIGINT NOT NULL,
    caption         TEXT,
    memory_date     DATE,
    location        VARCHAR(200),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Media Files
CREATE TABLE media_files (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    memory_id       BIGINT NOT NULL,
    file_url        VARCHAR(500) NOT NULL,
    file_type       ENUM('IMAGE', 'VIDEO') NOT NULL,
    file_name       VARCHAR(255),
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (memory_id) REFERENCES memories(id) ON DELETE CASCADE
);

-- Comments
CREATE TABLE comments (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    memory_id       BIGINT NOT NULL,
    user_id         BIGINT NOT NULL,
    content         TEXT NOT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (memory_id) REFERENCES memories(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Likes
CREATE TABLE likes (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    memory_id       BIGINT NOT NULL,
    user_id         BIGINT NOT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_memory_user (memory_id, user_id),
    FOREIGN KEY (memory_id) REFERENCES memories(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Notifications
CREATE TABLE notifications (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    trip_id         BIGINT,
    type            VARCHAR(50) NOT NULL,
    message         TEXT NOT NULL,
    is_read         BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE
);

-- Activity Logs (Timeline)
CREATE TABLE activity_logs (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id         BIGINT NOT NULL,
    user_id         BIGINT,
    action_type     VARCHAR(50) NOT NULL,
    description     TEXT NOT NULL,
    metadata        JSON,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Favorite Destinations
CREATE TABLE favorite_destinations (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id         BIGINT NOT NULL,
    destination     VARCHAR(200) NOT NULL,
    notes           TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Trip Ratings
CREATE TABLE trip_ratings (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    trip_id         BIGINT NOT NULL,
    user_id         BIGINT NOT NULL,
    rating          TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    review          TEXT,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_trip_user_rating (trip_id, user_id),
    FOREIGN KEY (trip_id) REFERENCES trips(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for search and filters
CREATE INDEX idx_trips_destination ON trips(destination);
CREATE INDEX idx_trips_status ON trips(status);
CREATE INDEX idx_trips_leader ON trips(leader_id);
CREATE INDEX idx_expenses_trip ON expenses(trip_id);
CREATE INDEX idx_expenses_paid_by ON expenses(paid_by);
CREATE INDEX idx_expenses_category ON expenses(category);
CREATE INDEX idx_expenses_date ON expenses(expense_date);
CREATE INDEX idx_expense_splits_expense ON expense_splits(expense_id);
CREATE INDEX idx_trip_members_user ON trip_members(user_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_activity_trip ON activity_logs(trip_id, created_at);
CREATE INDEX idx_users_reset_token ON users(reset_token);
CREATE INDEX idx_memories_trip ON memories(trip_id);

-- ==========================================
-- Sample Seed Data for Demonstrations & Testing
-- ==========================================
INSERT INTO users (id, name, email, password_hash, phone, email_verified) VALUES
(1, 'Alex Mercer', 'alex@tripsync.io', '$2a$10$Uau9m6k2IaSNSHPMZce1buqNWZbs8k5iatYdeHHXhamm3YXrnv3aG', '+91 98765 43210', TRUE),
(2, 'Sarah Chen', 'sarah@tripsync.io', '$2a$10$Uau9m6k2IaSNSHPMZce1buqNWZbs8k5iatYdeHHXhamm3YXrnv3aG', '+91 98765 43211', TRUE),
(3, 'Rohit Verma', 'rohit@tripsync.io', '$2a$10$Uau9m6k2IaSNSHPMZce1buqNWZbs8k5iatYdeHHXhamm3YXrnv3aG', '+91 98765 43212', TRUE)
ON DUPLICATE KEY UPDATE name=VALUES(name), password_hash=VALUES(password_hash);

INSERT INTO trips (id, name, destination, start_date, end_date, budget, currency, max_members, description, invite_code, leader_id, status) VALUES
(1, 'Goa Coastal Roadtrip & Beach Getaway', 'Goa, India', '2026-12-15', '2026-12-20', 45000.00, 'INR', 6, 'Annual reunion roadtrip exploring North and South Goa beaches, water sports, and beach shacks.', 'GOA2026X', 1, 'ACTIVE')
ON DUPLICATE KEY UPDATE name=VALUES(name);

INSERT INTO trip_members (trip_id, user_id, role) VALUES
(1, 1, 'LEADER'),
(1, 2, 'MEMBER'),
(1, 3, 'MEMBER')
ON DUPLICATE KEY UPDATE role=VALUES(role);

INSERT INTO expenses (id, trip_id, title, amount, category, paid_by, expense_date, notes, created_by) VALUES
(1, 1, 'Beachfront Villa Booking Vagator (3 Nights)', 18000.00, 'HOTEL', 1, '2026-12-15', 'Private 3BHK villa with pool near Vagator beach', 1),
(2, 1, 'Seafood Dinner & Drinks at Fisherman Wharf', 5400.00, 'FOOD', 2, '2026-12-16', 'Prawn curry, butter garlic crab, and mocktails', 2),
(3, 1, 'Scuba Diving & Watersports at Grand Island', 9600.00, 'TICKETS', 3, '2026-12-17', 'Full boat cruise, underwater photo package included', 3),
(4, 1, 'Highway Toll & Self-Drive SUV Fuel', 3200.00, 'FUEL', 1, '2026-12-18', 'Diesel refill and expressway toll tags', 1)
ON DUPLICATE KEY UPDATE title=VALUES(title);

INSERT INTO expense_splits (expense_id, user_id, share_amount) VALUES
(1, 1, 6000.00), (1, 2, 6000.00), (1, 3, 6000.00),
(2, 1, 1800.00), (2, 2, 1800.00), (2, 3, 1800.00),
(3, 1, 3200.00), (3, 2, 3200.00), (3, 3, 3200.00),
(4, 1, 1066.67), (4, 2, 1066.67), (4, 3, 1066.66)
ON DUPLICATE KEY UPDATE share_amount=VALUES(share_amount);

INSERT INTO checklist_items (id, trip_id, item_name, category, created_by) VALUES
(1, 1, 'Sunscreen SPF 50+ & Sunglasses', 'Packing', 1),
(2, 1, 'Original Driving License for car rental', 'Documents', 1),
(3, 1, 'GoPro Camera with waterproof case & extra batteries', 'Electronics', 3),
(4, 1, 'First aid kit, motion sickness tablets, ORS', 'Medical', 2)
ON DUPLICATE KEY UPDATE item_name=VALUES(item_name);

INSERT INTO checklist_assignments (checklist_item_id, user_id, status) VALUES
(1, 1, 'BRINGING'),
(2, 1, 'BRINGING'),
(3, 3, 'BRINGING'),
(4, 2, 'NOT_BRINGING')
ON DUPLICATE KEY UPDATE status=VALUES(status);

INSERT INTO emergency_info (trip_id, hotel_details, vehicle_details, driver_contact, leader_contact, emergency_numbers, medical_info) VALUES
(1, 'Azure Tide Villa, Vagator Hill Road, North Goa', 'Toyota Innova Crysta (GA-07-T-4491)', '+91 98220 11223', '+91 98765 43210', 'Police: 112, Ambulance: 108', 'Nearest Hospital: St. Anthony Hospital, Anjuna')
ON DUPLICATE KEY UPDATE hotel_details=VALUES(hotel_details);

