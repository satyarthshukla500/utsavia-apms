-- Utsavia Sample Data
USE utsavia;

-- Zones
INSERT INTO zones (zone_name, capacity) VALUES
('Zone A - Adventure', 100),
('Zone B - Family Fun', 150),
('Zone C - Kids World', 80),
('Zone D - Thrill Zone', 120);

-- Rides
INSERT INTO rides (ride_name, min_height, capacity, status, zone_id, duration) VALUES
('Sky Wheel', 120, 40, 'active', 1, 10),
('Water Splash', 110, 28, 'active', 2, 8),
('Kiddie Coaster', 90, 14, 'active', 3, 5),
('Giant Drop', 140, 55, 'active', 4, 3),
('Merry Go Round', 0, 35, 'active', 3, 7),
('Haunted House', 130, 10, 'active', 1, 15);

-- Admin user
INSERT INTO users (name, email, password_hash, role, phone_number) VALUES
('Admin User', 'admin@utsavia.in', '.Ye4oKoEa3Ro9llC/.og/at2.uSpc/WIde', 'admin', '9000000000'),
('Raj Kumar', 'raj@utsavia.in', '.Ye4oKoEa3Ro9llC/.og/at2.uSpc/WIde', 'staff', '9111111111'),
('Amit Singh', 'amit@utsavia.in', '.Ye4oKoEa3Ro9llC/.og/at2.uSpc/WIde', 'staff', '9222222222'),
('Rahul Verma', 'rahul@test.com', '.Ye4oKoEa3Ro9llC/.og/at2.uSpc/WIde', 'visitor', '9333333333'),
('Priya Sharma', 'priya@test.com', '.Ye4oKoEa3Ro9llC/.og/at2.uSpc/WIde', 'visitor', '9444444444');

-- Staff
INSERT INTO staff (user_id, designation, shift_time, zone_id, phone_number) VALUES
(2, 'Ride Operator', 'Morning', 1, '9111111111'),
(3, 'Security Staff', 'Morning', 2, '9222222222');

-- Visitors
INSERT INTO visitors (user_id, age, contact_number) VALUES
(4, 25, '9333333333'),
(5, 22, '9444444444');

-- Slots for today
INSERT INTO slots (ride_id, slot_time, available_seats, date) VALUES
(1, '09:00:00', 20, CURDATE()),
(1, '11:00:00', 20, CURDATE()),
(1, '14:00:00', 20, CURDATE()),
(2, '09:30:00', 28, CURDATE()),
(2, '11:30:00', 28, CURDATE()),
(3, '10:00:00', 14, CURDATE()),
(3, '13:00:00', 14, CURDATE()),
(4, '09:00:00', 55, CURDATE()),
(4, '12:00:00', 55, CURDATE()),
(5, '09:00:00', 35, CURDATE()),
(5, '11:00:00', 35, CURDATE()),
(6, '10:00:00', 10, CURDATE()),
(6, '13:00:00', 10, CURDATE());

-- Live locations (for zone alert demo)
INSERT INTO live_locations (visitor_id, zone_id, timestamp, location_status) VALUES
(1, 2, NOW(), 'active'),
(2, 2, NOW(), 'active');
