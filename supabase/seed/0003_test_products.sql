-- Test products for HOME & CO.: one for each situation worth trying at checkout.
-- They are tagged 'test' and their names start with "Test ·", so they are easy to spot and remove.
-- Safe to run again: it replaces the test products (which also resets their stock).
-- Remove them before going live with supabase/seed/0003_test_products_remove.sql.

delete from public.products where store_id = 'home-co' and 'test' = any (tags);

-- 1. Cheap: for trying a real payment with very little money. Under the free-delivery amount, so delivery is charged.
insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, tags, rating_avg, rating_count)
  values ('home-co', 'test-cheap-item', 'Test · Cheap Item', 'Test Cheap', 'A GHS 5 product for trying payments without spending much. Plenty in stock.',
          (select id from public.categories where store_id = 'home-co' and slug = 'utensils-tools'), 'active', 5, '{test}', 4.5, 12);
insert into public.product_variants (product_id, sku, on_hand, target)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-cheap-item'), 'TEST-CHEAP', 500, 500);
insert into public.product_images (product_id, path, alt, position, display)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-cheap-item'), 'home-co/utensil-set.webp', 'Test · Cheap Item', 0, '{}'::jsonb);

-- 2. Low stock: only 2 can be ordered. Ordering 3 should be refused with "Only 2 left".
insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, tags, rating_avg, rating_count)
  values ('home-co', 'test-only-2-left', 'Test · Only 2 Left', 'Test Low Stock', 'Only two in stock. Try ordering three, or order both and see it sell out.',
          (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 150, '{test}', 4.2, 8);
insert into public.product_variants (product_id, sku, on_hand, target)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-only-2-left'), 'TEST-LOW', 2, 20);
insert into public.product_images (product_id, path, alt, position, display)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-only-2-left'), 'home-co/frying-pan.webp', 'Test · Only 2 Left', 0, '{}'::jsonb);

-- 3. Out of stock, with a restock date two weeks from today.
insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, tags, restock_due, rating_avg, rating_count)
  values ('home-co', 'test-out-of-stock', 'Test · Out of Stock', 'Test Sold Out', 'None in stock. It should not be possible to order this.',
          (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 200, '{test}', current_date + 14, 4.0, 5);
insert into public.product_variants (product_id, sku, on_hand, target)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-out-of-stock'), 'TEST-OUT', 0, 20);
insert into public.product_images (product_id, path, alt, position, display)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-out-of-stock'), 'home-co/stockpot.webp', 'Test · Out of Stock', 0, '{"blend":true}'::jsonb);

-- 4. On sale: was GHS 400, now GHS 300.
insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, tags, rating_avg, rating_count)
  values ('home-co', 'test-on-sale', 'Test · On Sale', 'Test Sale', 'Reduced from GHS 400 to GHS 300. It should appear under Deals.',
          (select id from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances'), 'active', 300, 400, '{Sale}', '{test}', 4.7, 31);
insert into public.product_variants (product_id, sku, on_hand, target)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-on-sale'), 'TEST-SALE', 50, 50);
insert into public.product_images (product_id, path, alt, position, display)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-on-sale'), 'home-co/air-fryer.webp', 'Test · On Sale', 0, '{}'::jsonb);

-- 5. Sizes with different prices and stock: Small GHS 250 (10 in stock), Medium GHS 300 (1 left), Large GHS 350 (none).
insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, tags, options, details, rating_avg, rating_count)
  values ('home-co', 'test-with-sizes', 'Test · With Sizes', 'Test Sizes', 'Three sizes, each with its own price and stock: Small has 10, Medium has 1, Large has none.',
          (select id from public.categories where store_id = 'home-co' and slug = 'storage-organisation'), 'active', 250, '{test}',
          '[{"name":"Size","values":["Small","Medium","Large"]}]'::jsonb, '{"initialOption":"Small"}'::jsonb, 4.4, 17);
insert into public.product_variants (product_id, sku, option_values, price, on_hand, target, position)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-with-sizes'), 'TEST-SIZE-S', array['Small'], 250, 10, 20, 0),
         ((select id from public.products where store_id = 'home-co' and slug = 'test-with-sizes'), 'TEST-SIZE-M', array['Medium'], 300, 1, 20, 1),
         ((select id from public.products where store_id = 'home-co' and slug = 'test-with-sizes'), 'TEST-SIZE-L', array['Large'], 350, 0, 20, 2);
insert into public.product_images (product_id, path, alt, position, display)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-with-sizes'), 'home-co/storage-jars.webp', 'Test · With Sizes', 0, '{}'::jsonb);

-- 6. Just over the free-delivery amount on its own (GHS 500), so standard delivery is free.
insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, tags, rating_avg, rating_count)
  values ('home-co', 'test-free-delivery', 'Test · Free Delivery', 'Test Free Delivery', 'Costs exactly GHS 500, the amount from which standard delivery is free.',
          (select id from public.categories where store_id = 'home-co' and slug = 'dining-tableware'), 'active', 500, '{test}', 4.6, 22);
insert into public.product_variants (product_id, sku, on_hand, target)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-free-delivery'), 'TEST-FREE', 100, 100);
insert into public.product_images (product_id, path, alt, position, display)
  values ((select id from public.products where store_id = 'home-co' and slug = 'test-free-delivery'), 'home-co/dinnerware.webp', 'Test · Free Delivery', 0, '{}'::jsonb);
