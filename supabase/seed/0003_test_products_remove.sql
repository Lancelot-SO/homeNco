-- Removes the test products added by 0003_test_products.sql. Run this before going live.
-- Orders already placed for them keep their lines (name and price were copied onto the order).
delete from public.products where store_id = 'home-co' and 'test' = any (tags);
