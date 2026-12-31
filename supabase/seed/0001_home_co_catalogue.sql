-- Seed: the HOME & CO. catalogue, generated from the storefront's mock data.
-- Run once, after migration 0006. Stock levels are placeholders (20 each, 0 where the design shows "out of stock").

begin;

do $$ begin
  if exists (select 1 from public.products where store_id = 'home-co') then
    raise exception 'HOME & CO. products are already in the database; this seed has been run before.';
  end if;
end $$;

-- Categories
insert into public.categories (store_id, name, short_name, slug, image_path, position) values ('home-co', 'Cookware', null, 'cookware', 'home-co/dutch-oven.webp', 1);
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Woks', 'cookware-woks', 1 from public.categories where store_id = 'home-co' and slug = 'cookware';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Stockpots', 'cookware-stockpots', 2 from public.categories where store_id = 'home-co' and slug = 'cookware';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Frying pans', 'cookware-frying-pans', 3 from public.categories where store_id = 'home-co' and slug = 'cookware';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Cookware sets', 'cookware-cookware-sets', 4 from public.categories where store_id = 'home-co' and slug = 'cookware';
insert into public.categories (store_id, name, short_name, slug, image_path, position) values ('home-co', 'Kitchen appliances', 'Appliances', 'kitchen-appliances', 'home-co/air-fryer.webp', 2);
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Air fryers', 'kitchen-appliances-air-fryers', 1 from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Blenders', 'kitchen-appliances-blenders', 2 from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Kettles', 'kitchen-appliances-kettles', 3 from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Rice cookers', 'kitchen-appliances-rice-cookers', 4 from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances';
insert into public.categories (store_id, name, short_name, slug, image_path, position) values ('home-co', 'Utensils & tools', null, 'utensils-tools', 'home-co/utensil-set.webp', 3);
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Utensil sets', 'utensils-tools-utensil-sets', 1 from public.categories where store_id = 'home-co' and slug = 'utensils-tools';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Knives', 'utensils-tools-knives', 2 from public.categories where store_id = 'home-co' and slug = 'utensils-tools';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Boards', 'utensils-tools-boards', 3 from public.categories where store_id = 'home-co' and slug = 'utensils-tools';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Gadgets', 'utensils-tools-gadgets', 4 from public.categories where store_id = 'home-co' and slug = 'utensils-tools';
insert into public.categories (store_id, name, short_name, slug, image_path, position) values ('home-co', 'Dining & tableware', 'Dining', 'dining-tableware', 'home-co/dinnerware.webp', 4);
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Dinner sets', 'dining-tableware-dinner-sets', 1 from public.categories where store_id = 'home-co' and slug = 'dining-tableware';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Glasses', 'dining-tableware-glasses', 2 from public.categories where store_id = 'home-co' and slug = 'dining-tableware';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Cutlery', 'dining-tableware-cutlery', 3 from public.categories where store_id = 'home-co' and slug = 'dining-tableware';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Serveware', 'dining-tableware-serveware', 4 from public.categories where store_id = 'home-co' and slug = 'dining-tableware';
insert into public.categories (store_id, name, short_name, slug, image_path, position) values ('home-co', 'Storage & organisation', 'Storage', 'storage-organisation', 'home-co/storage-jars.webp', 5);
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Containers', 'storage-organisation-containers', 1 from public.categories where store_id = 'home-co' and slug = 'storage-organisation';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Jars', 'storage-organisation-jars', 2 from public.categories where store_id = 'home-co' and slug = 'storage-organisation';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Laundry baskets', 'storage-organisation-laundry-baskets', 3 from public.categories where store_id = 'home-co' and slug = 'storage-organisation';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Shelving', 'storage-organisation-shelving', 4 from public.categories where store_id = 'home-co' and slug = 'storage-organisation';
insert into public.categories (store_id, name, short_name, slug, image_path, position) values ('home-co', 'Knives & blocks', 'Knives', 'knives-blocks', 'home-co/knife-block.webp', 6);
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Knife blocks', 'knives-blocks-knife-blocks', 1 from public.categories where store_id = 'home-co' and slug = 'knives-blocks';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Chef’s knives', 'knives-blocks-chef-s-knives', 2 from public.categories where store_id = 'home-co' and slug = 'knives-blocks';
insert into public.categories (store_id, parent_id, name, slug, position) select 'home-co', id, 'Sharpeners', 'knives-blocks-sharpeners', 3 from public.categories where store_id = 'home-co' and slug = 'knives-blocks';
insert into public.categories (store_id, name, short_name, slug, image_path, position) values ('home-co', 'Home & living', 'Home', 'home-living', null, 7);

-- Products, their variants and photos

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'laundry-basket', 'Laundry Basket, Leather Handles', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'storage-organisation'), 'active', 230, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.8, 1033, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'laundry-basket'), 'HC-0101', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'laundry-basket'), 'home-co/classic-laundry-basket.webp', 'Laundry Basket, Leather Handles', 0, '{"cover":true}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'vegetable-chopper', 'Vegetable Chopper, 12 Blades', 'Vegetable Chopper', '', (select id from public.categories where store_id = 'home-co' and slug = 'utensils-tools'), 'active', 165, null, array['New'], '[]'::jsonb, '{}'::jsonb, 4.6, 38, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'vegetable-chopper'), 'HC-0102', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'vegetable-chopper'), 'home-co/vegetable-chopper.webp', 'Vegetable Chopper, 12 Blades', 0, '{"cover":true,"blend":true,"position":"50% 70%"}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'rotary-grater', 'Rotary Grater, 3 Drums', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'utensils-tools'), 'active', 140, null, array['New'], '[]'::jsonb, '{}'::jsonb, 4.5, 21, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'rotary-grater'), 'HC-0103', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'rotary-grater'), 'home-co/rotary-grater.webp', 'Rotary Grater, 3 Drums', 0, '{"blend":true,"crop":{"height":"217.39%","top":"-47.83%"}}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'honeycomb-wok-set', 'Honeycomb Wok Set', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 1450, null, array['New'], '[]'::jsonb, '{}'::jsonb, 4.9, 17, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-wok-set'), 'HC-0104', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-wok-set'), 'home-co/wok-set.webp', 'Honeycomb Wok Set', 0, '{"blend":true}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'slow-juicer', 'Slow Juicer', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances'), 'active', 890, null, array['New'], '[]'::jsonb, '{}'::jsonb, 4.7, 29, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'slow-juicer'), 'HC-0105', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'slow-juicer'), 'home-co/slow-juicer.webp', 'Slow Juicer', 0, '{"blend":true}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'glass-jug-blender', 'Glass Jug Blender, 1.5L', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances'), 'active', 520, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.7, 126, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'glass-jug-blender'), 'HC-0106', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'glass-jug-blender'), 'home-co/blender.webp', 'Glass Jug Blender, 1.5L', 0, '{"blend":true}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'cast-iron-cookware-set', 'Cast iron cookware set, 4 pieces', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 1250, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.7, 98, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'cast-iron-cookware-set'), 'HC-0107', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'cast-iron-cookware-set'), 'home-co/cast-iron-set.webp', 'Cast iron cookware set, 4 pieces', 0, '{"crop":{"height":"256.41%","top":"-56.41%"}}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'kosdecor-mint-cookware-set', 'Kosdecor Mint Cookware Set', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 560, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.8, 402, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'kosdecor-mint-cookware-set'), 'HC-0108', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'kosdecor-mint-cookware-set'), 'home-co/pots-pans.webp', 'Kosdecor Mint Cookware Set', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'portable-washing-machine', 'Portable Washing Machine', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'home-living'), 'active', 780, null, array['New'], '[]'::jsonb, '{}'::jsonb, 4.6, 44, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'portable-washing-machine'), 'HC-0109', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'portable-washing-machine'), 'home-co/washing-machine.webp', 'Portable Washing Machine', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'stackable-stool', 'Stackable Stool', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'home-living'), 'active', 120, null, array['New'], '[]'::jsonb, '{}'::jsonb, 4.8, 12, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'stackable-stool'), 'HC-0110', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'stackable-stool'), 'home-co/stool.webp', 'Stackable Stool', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'electric-rice-cooker', 'Electric Rice Cooker', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances'), 'active', 379, 520, '{}', '[]'::jsonb, '{}'::jsonb, 4.7, 913, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'electric-rice-cooker'), 'HC-0111', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'electric-rice-cooker'), 'home-co/rice-cooker.webp', 'Electric Rice Cooker', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'ribbed-tumblers-set-of-4', 'Ribbed Tumblers, Set of 4', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'dining-tableware'), 'active', 120, 145, '{}', '[]'::jsonb, '{}'::jsonb, 4.6, 510, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'ribbed-tumblers-set-of-4'), 'HC-0112', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'ribbed-tumblers-set-of-4'), 'home-co/ribbed-tumblers.webp', 'Ribbed Tumblers, Set of 4', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'non-stick-frying-pan-24cm', 'Non-Stick Frying Pan, 24cm', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 155, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.6, 611, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'non-stick-frying-pan-24cm'), 'HC-0113', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'non-stick-frying-pan-24cm'), 'home-co/frying-pan-24cm.webp', 'Non-Stick Frying Pan, 24cm', 0, '{"blend":true}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'stainless-stockpot-20cm', 'Stainless Stockpot, 20cm', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 520, 590, '{}', '[]'::jsonb, '{}'::jsonb, 4.7, 98, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'stainless-stockpot-20cm'), 'HC-0114', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'stainless-stockpot-20cm'), 'home-co/stockpot.webp', 'Stainless Stockpot, 20cm', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'stainless-stockpot-28cm', 'Stainless Stockpot, 28cm', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 680, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.7, 302, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'stainless-stockpot-28cm'), 'HC-0115', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'stainless-stockpot-28cm'), 'home-co/stockpot.webp', 'Stainless Stockpot, 28cm', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'stainless-stockpot-32cm', 'Stainless Stockpot, 32cm', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 890, 990, '{}', '[]'::jsonb, '{}'::jsonb, 4.9, 156, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'stainless-stockpot-32cm'), 'HC-0116', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'stainless-stockpot-32cm'), 'home-co/stockpot.webp', 'Stainless Stockpot, 32cm', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'honeycomb-stainless-wok-36cm', 'Honeycomb Stainless Wok, 36cm', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 890, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.8, 402, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok-36cm'), 'HC-0117', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok-36cm'), 'home-co/cream-dutch-oven.webp', 'Honeycomb Stainless Wok, 36cm', 0, '{"blend":true}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'honeycomb-stainless-wok', 'Honeycomb Stainless Wok, 32cm', 'Honeycomb Wok', 'Stainless steel wok with a raised honeycomb pattern across the cooking surface, so food releases easily and the surface stands up to metal spoons. Wide enough for fried rice, stir-fries and stews for the whole family, with two sturdy handles for lifting it full. Rinses clean in seconds.', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 680, 820, '{}', '[{"name":"Colour","values":["Stainless"]},{"name":"Size","values":["28cm","32cm","36cm"]}]'::jsonb, '{"label":"Wok","ratingNote":"New reviews this week","related":["non-stick-frying-pan-28cm","laundry-basket","12-piece-dinner-set","stainless-electric-kettle"],"initialOption":"32cm"}'::jsonb, 4.8, 1204, 3200);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok'), 'HC-0118-28CM', array['Stainless', '28cm'], 20, 40, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok'), 'HC-0118-32CM', array['Stainless', '32cm'], 20, 40, 1);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok'), 'HC-0118-36CM', array['Stainless', '36cm'], 20, 40, 2);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok'), 'home-co/dutch-oven.webp', 'Honeycomb Stainless Wok, 32cm', 0, '{"cover":true}'::jsonb);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok'), 'home-co/cream-dutch-oven.webp', 'Honeycomb Stainless Wok, 32cm', 1, '{"cover":true,"blend":true}'::jsonb);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok'), 'home-co/product-wok-open.webp', 'Honeycomb Stainless Wok, 32cm', 2, '{"cover":true,"blend":true}'::jsonb);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok'), 'home-co/classic-insta-jollof.webp', 'Honeycomb Stainless Wok, 32cm', 3, '{"cover":true,"video":true}'::jsonb);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok'), 'home-co/classic-insta-stove.webp', 'Honeycomb Stainless Wok, 32cm', 4, '{"cover":true}'::jsonb);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'honeycomb-stainless-wok'), 'home-co/classic-insta-cook.webp', 'Honeycomb Stainless Wok, 32cm', 5, '{"cover":true}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'stainless-steel-stockpot', 'Stainless Steel Stockpot', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 680, 820, '{}', '[]'::jsonb, '{}'::jsonb, 4.8, 488, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'stainless-steel-stockpot'), 'HC-0119', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'stainless-steel-stockpot'), 'home-co/stockpot.webp', 'Stainless Steel Stockpot', 0, '{"blend":true}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'non-stick-frying-pan-28cm', 'Non-Stick Frying Pan, 28cm', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 185, 230, '{}', '[]'::jsonb, '{}'::jsonb, 4.6, 842, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'non-stick-frying-pan-28cm'), 'HC-0120', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'non-stick-frying-pan-28cm'), 'home-co/frying-pan.webp', 'Non-Stick Frying Pan, 28cm', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'digital-air-fryer', 'Digital Air Fryer, 5.5L', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances'), 'active', 899, 1290, '{}', '[]'::jsonb, '{}'::jsonb, 4.8, 1076, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'digital-air-fryer'), 'HC-0121', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'digital-air-fryer'), 'home-co/air-fryer.webp', 'Digital Air Fryer, 5.5L', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'sonifer-stainless-blender', 'Sonifer Stainless Blender', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances'), 'active', 650, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.9, 156, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'sonifer-stainless-blender'), 'HC-0122', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'sonifer-stainless-blender'), 'home-co/sonifer-blender.webp', 'Sonifer Stainless Blender', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'stainless-electric-kettle', 'Stainless Electric Kettle', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'kitchen-appliances'), 'active', 310, 449, '{}', '[]'::jsonb, '{}'::jsonb, 4.7, 2310, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'stainless-electric-kettle'), 'HC-0123', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'stainless-electric-kettle'), 'home-co/electric-kettle.webp', 'Stainless Electric Kettle', 0, '{"cover":true,"blend":true}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'silicone-utensil-set', 'Silicone Utensil Set', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'utensils-tools'), 'active', 230, 275, '{}', '[]'::jsonb, '{}'::jsonb, 4.7, 689, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'silicone-utensil-set'), 'HC-0124', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'silicone-utensil-set'), 'home-co/utensil-set.webp', 'Silicone Utensil Set', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', '12-piece-dinner-set', '12-Piece Dinner Set', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'dining-tableware'), 'active', 495, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.6, 265, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = '12-piece-dinner-set'), 'HC-0125', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = '12-piece-dinner-set'), 'home-co/dinnerware.webp', '12-Piece Dinner Set', 0, '{"cover":true,"blend":true}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'wok-frying-pan-bundle', 'Wok + Frying Pan Bundle', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 799, 940, '{}', '[]'::jsonb, '{}'::jsonb, 4.7, 96, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'wok-frying-pan-bundle'), 'HC-0126', '{}', 0, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'wok-frying-pan-bundle'), 'home-co/frying-pan.webp', 'Wok + Frying Pan Bundle', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'cast-iron-stockpot', 'Cast Iron Stockpot', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'cookware'), 'active', 420, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.6, 154, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'cast-iron-stockpot'), 'HC-0127', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'cast-iron-stockpot'), 'home-co/search-black-stockpot.webp', 'Cast Iron Stockpot', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', '6-piece-knife-block', '6-Piece Knife Block Set', 'Knife Block', 'Six stainless steel knives in an angled hardwood block: chef’s, bread, carving, utility and paring knives plus kitchen scissors. Full-tang blades hold their edge, and the riveted handles stay comfortable through a long prep session. Hand wash and dry to keep them sharp.', (select id from public.categories where store_id = 'home-co' and slug = 'utensils-tools'), 'active', 640, 820, '{}', '[{"name":"Colour","values":["Stainless"]},{"name":"Set","values":["5-piece","6-piece","8-piece"]}]'::jsonb, '{"label":"Knife block","ratingNote":"New reviews this week","waiting":23,"related":["non-stick-frying-pan-28cm","laundry-basket","12-piece-dinner-set","stainless-electric-kettle"],"initialOption":"6-piece"}'::jsonb, 4.8, 1204, 3200);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = '6-piece-knife-block'), 'HC-0128-5-PIECE', array['Stainless', '5-piece'], 0, 40, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = '6-piece-knife-block'), 'HC-0128-6-PIECE', array['Stainless', '6-piece'], 0, 40, 1);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = '6-piece-knife-block'), 'HC-0128-8-PIECE', array['Stainless', '8-piece'], 0, 40, 2);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = '6-piece-knife-block'), 'home-co/knife-block.webp', '6-Piece Knife Block Set', 0, '{}'::jsonb);

insert into public.products (store_id, slug, name, short_name, description, category_id, status, price, was_price, labels, options, details, rating_avg, rating_count, sold_count)
  values ('home-co', 'storage-jars-set-of-3', 'Storage Jars, Set of 3', null, '', (select id from public.categories where store_id = 'home-co' and slug = 'storage-organisation'), 'active', 210, null, '{}', '[]'::jsonb, '{}'::jsonb, 4.8, 1033, 0);
insert into public.product_variants (product_id, sku, option_values, on_hand, target, position) values ((select id from public.products where store_id = 'home-co' and slug = 'storage-jars-set-of-3'), 'HC-0129', '{}', 20, 40, 0);
insert into public.product_images (product_id, path, alt, position, display) values ((select id from public.products where store_id = 'home-co' and slug = 'storage-jars-set-of-3'), 'home-co/storage-jars.webp', 'Storage Jars, Set of 3', 0, '{}'::jsonb);

-- Collections. Which products belong to each is a first guess: adjust in the admin.
insert into public.collections (store_id, slug, name, description, position) values ('home-co', 'new-arrivals', 'New arrivals', 'Fresh in this week', 1);
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 0 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'new-arrivals' and p.store_id = 'home-co' and p.slug = 'vegetable-chopper';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 1 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'new-arrivals' and p.store_id = 'home-co' and p.slug = 'rotary-grater';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 2 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'new-arrivals' and p.store_id = 'home-co' and p.slug = 'honeycomb-wok-set';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 3 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'new-arrivals' and p.store_id = 'home-co' and p.slug = 'slow-juicer';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 4 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'new-arrivals' and p.store_id = 'home-co' and p.slug = 'portable-washing-machine';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 5 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'new-arrivals' and p.store_id = 'home-co' and p.slug = 'stackable-stool';
insert into public.collections (store_id, slug, name, description, position) values ('home-co', 'best-sellers', 'Best sellers', 'Best sellers', 2);
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 0 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'best-sellers' and p.store_id = 'home-co' and p.slug = 'stainless-electric-kettle';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 1 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'best-sellers' and p.store_id = 'home-co' and p.slug = 'honeycomb-stainless-wok';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 2 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'best-sellers' and p.store_id = 'home-co' and p.slug = '6-piece-knife-block';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 3 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'best-sellers' and p.store_id = 'home-co' and p.slug = 'digital-air-fryer';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 4 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'best-sellers' and p.store_id = 'home-co' and p.slug = 'laundry-basket';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 5 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'best-sellers' and p.store_id = 'home-co' and p.slug = 'storage-jars-set-of-3';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 6 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'best-sellers' and p.store_id = 'home-co' and p.slug = 'electric-rice-cooker';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 7 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'best-sellers' and p.store_id = 'home-co' and p.slug = 'non-stick-frying-pan-28cm';
insert into public.collections (store_id, slug, name, description, position) values ('home-co', 'home-essentials', 'Home essentials', 'Set up a new home in one go', 3);
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 0 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'home-essentials' and p.store_id = 'home-co' and p.slug = 'laundry-basket';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 1 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'home-essentials' and p.store_id = 'home-co' and p.slug = 'honeycomb-wok-set';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 2 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'home-essentials' and p.store_id = 'home-co' and p.slug = 'cast-iron-cookware-set';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 3 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'home-essentials' and p.store_id = 'home-co' and p.slug = 'kosdecor-mint-cookware-set';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 4 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'home-essentials' and p.store_id = 'home-co' and p.slug = 'ribbed-tumblers-set-of-4';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 5 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'home-essentials' and p.store_id = 'home-co' and p.slug = 'non-stick-frying-pan-24cm';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 6 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'home-essentials' and p.store_id = 'home-co' and p.slug = 'stainless-stockpot-20cm';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 7 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'home-essentials' and p.store_id = 'home-co' and p.slug = 'stainless-stockpot-28cm';
insert into public.collections (store_id, slug, name, description, position) values ('home-co', 'gifts-under-300', 'Gifts under GHS 300', 'Housewarmings and birthdays', 4);
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 0 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'gifts-under-300' and p.store_id = 'home-co' and p.slug = 'laundry-basket';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 1 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'gifts-under-300' and p.store_id = 'home-co' and p.slug = 'vegetable-chopper';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 2 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'gifts-under-300' and p.store_id = 'home-co' and p.slug = 'rotary-grater';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 3 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'gifts-under-300' and p.store_id = 'home-co' and p.slug = 'stackable-stool';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 4 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'gifts-under-300' and p.store_id = 'home-co' and p.slug = 'ribbed-tumblers-set-of-4';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 5 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'gifts-under-300' and p.store_id = 'home-co' and p.slug = 'non-stick-frying-pan-24cm';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 6 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'gifts-under-300' and p.store_id = 'home-co' and p.slug = 'non-stick-frying-pan-28cm';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 7 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'gifts-under-300' and p.store_id = 'home-co' and p.slug = 'silicone-utensil-set';
insert into public.collection_products (collection_id, product_id, position) select c.id, p.id, 8 from public.collections c, public.products p where c.store_id = 'home-co' and c.slug = 'gifts-under-300' and p.store_id = 'home-co' and p.slug = 'storage-jars-set-of-3';

commit;
