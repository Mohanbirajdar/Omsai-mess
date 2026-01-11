-- Check if membership_requests table exists and view its data
SELECT * FROM membership_requests ORDER BY requested_at DESC LIMIT 10;

-- If the table is empty, insert a test request:
/*
INSERT INTO membership_requests (
  full_name, 
  email, 
  phone, 
  parent_mobile, 
  joining_date, 
  password_hash, 
  status
) VALUES (
  'Test Member',
  'test@example.com',
  '1234567890',
  '0987654321',
  '2025-11-22',
  'temp_password_hash',
  'pending'
);
*/

-- Count requests by status
SELECT status, COUNT(*) as count 
FROM membership_requests 
GROUP BY status;
