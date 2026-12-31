-- Removes the test admin added by 0005_test_admin.sql. Run this before going live.
-- The store must keep one owner, so make a real owner first (0004_first_owner.sql): if the test admin
-- is the only owner, this stops with "The store needs at least one owner" and removes nothing.
delete from auth.users where lower(email) = 'admin@gmail.com';
