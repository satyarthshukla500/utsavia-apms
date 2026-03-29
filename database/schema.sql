-- Utsavia Amusement Park Management System
-- MySQL Schema
-- Run this file in XAMPP MySQL (port 3306)
-- Create the database first: CREATE DATABASE utsavia;

CREATE DATABASE IF NOT EXISTS utsavia;
USE utsavia;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('visitor','staff','admin') NOT NULL,
    phone_number VARCHAR(20) NOT NULL
);

CREATE TABLE zones (
    zone_id INT AUTO_INCREMENT PRIMARY KEY,
    zone_name VARCHAR(100) NOT NULL,
    capacity INT NOT NULL
);

CREATE TABLE visitors (
    visitor_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    age INT,
    contact_number VARCHAR(20),
    address TEXT,
    date_of_birth DATE,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

CREATE TABLE rides (
    ride_id INT AUTO_INCREMENT PRIMARY KEY,
    ride_name VARCHAR(100) NOT NULL,
    min_height INT,
    capacity INT NOT NULL,
    status ENUM('active','maintenance','closed') DEFAULT 'active',
    zone_id INT NOT NULL,
    duration INT NOT NULL,
    FOREIGN KEY (zone_id) REFERENCES zones(zone_id)
);

CREATE TABLE slots (
    slot_id INT AUTO_INCREMENT PRIMARY KEY,
    ride_id INT NOT NULL,
    slot_time TIME NOT NULL,
    available_seats INT NOT NULL,
    date DATE NOT NULL,
    FOREIGN KEY (ride_id) REFERENCES rides(ride_id)
);

CREATE TABLE bookings (
    booking_id INT AUTO_INCREMENT PRIMARY KEY,
    visitor_id INT NOT NULL,
    slot_id INT NOT NULL,
    booking_date DATE NOT NULL,
    booking_time TIME NOT NULL,
    status ENUM('confirmed','cancelled','checked-in') DEFAULT 'confirmed',
    num_tickets INT NOT NULL,
    FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id),
    FOREIGN KEY (slot_id) REFERENCES slots(slot_id)
);

CREATE TABLE staff (
    staff_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    designation ENUM('Ride Operator','Security Staff') NOT NULL,
    shift_time VARCHAR(50),
    zone_id INT NOT NULL,
    phone_number VARCHAR(20),
    FOREIGN KEY (user_id) REFERENCES users(user_id),
    FOREIGN KEY (zone_id) REFERENCES zones(zone_id)
);

CREATE TABLE bills (
    bill_id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    payment_status ENUM('pending','paid','refunded') DEFAULT 'pending',
    bill_date DATE NOT NULL,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
);

CREATE TABLE payments (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,
    bill_id INT NOT NULL,
    payment_date DATE NOT NULL,
    payment_type VARCHAR(50),
    amount DECIMAL(10,2) NOT NULL,
    transaction_id VARCHAR(100),
    FOREIGN KEY (bill_id) REFERENCES bills(bill_id)
);

CREATE TABLE live_locations (
    location_id INT AUTO_INCREMENT PRIMARY KEY,
    visitor_id INT NOT NULL,
    zone_id INT NOT NULL,
    timestamp DATETIME NOT NULL,
    location_status ENUM('active','off') DEFAULT 'active',
    FOREIGN KEY (visitor_id) REFERENCES visitors(visitor_id),
    FOREIGN KEY (zone_id) REFERENCES zones(zone_id)
);

