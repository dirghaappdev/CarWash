-- Seed data for Namaste Auto Station (@namaste.auto.station)

insert into public.stations (slug, name_en, name_mr, instagram_handle, whatsapp_number)
values (
  'namaste-auto-station',
  'Namaste Auto Station',
  'नमस्ते ऑटो स्टेशन',
  '@namaste.auto.station',
  '919834603708'
)
on conflict (slug) do nothing;

insert into public.bays (station_id, code, name_mr, supported_category)
select s.id, v.code, v.name_mr, v.cat::public.vehicle_category
from public.stations s
cross join (
  values
    ('BAY-1', 'बे १ — कार प्रेशर व फोम', 'car'),
    ('BAY-2', 'बे २ — कार ड्रायिंग व QC', 'car'),
    ('BAY-3', 'बे ३ — बाईक एक्सप्रेस वॉश', 'bike')
) as v(code, name_mr, cat)
where s.slug = 'namaste-auto-station'
on conflict (station_id, code) do nothing;

insert into public.services (
  slug, category, name_en, name_mr, description_mr,
  includes_outer, includes_inner, includes_underbody,
  base_price, prebook_coins, duration_mins, sort_order
)
values
  ('car-outer-foam', 'car', 'Car Snow Foam Outer Wash', 'कार स्नो फोम आउटर वॉश', 'प्रेशर वॉश, स्नो फोम व मायक्रोफायबर ड्रायिंग', true, false, false, 200.00, 20, 20, 1),
  ('car-full-spa', 'car', 'Car Outer + Inner Spa', 'कार आउटर + इनर संपूर्ण वॉश', 'व्हॅक्यूम, डॅशबोर्ड पॉलिश व स्नो फोम वॉश', true, true, false, 350.00, 35, 35, 2),
  ('car-underbody-shield', 'car', 'Car Outer + Inner + Underbody', 'कार आउटर + इनर + अंडरबॉडी वॉश', 'अंडरबॉडी प्रेशर जेट, अँटी-रस्ट क्लीनिंग व पूर्ण स्पा', true, true, true, 500.00, 50, 45, 3),
  ('bike-express-foam', 'bike', 'Bike Express Foam Wash', 'बाईक एक्सप्रेस फोम वॉश', 'स्नो फोम, चेन क्लीन व ग्लॉस फिनिश', true, false, false, 100.00, 10, 12, 4)
on conflict (slug) do nothing;

insert into public.membership_plans (
  slug, category, name_en, name_mr, duration_days, washes_included,
  includes_outer, includes_inner, includes_underbody, price, discount_badge_mr
)
values
  ('silver-car-care', 'car', 'Silver Car Care', 'सिल्व्हर कार केअर (मासिक)', 30, 4, true, true, false, 1199.00, '२०% बचत'),
  ('gold-car-underbody', 'car', 'Gold All-Weather Shield', 'गोल्ड ऑल-वेदर प्लॅन (३ महिने)', 90, 12, true, true, true, 3999.00, 'Outer+Inner+Underbody'),
  ('bike-monthly-shine', 'bike', 'Bike Monthly Shine', 'बाईक मंथली शाइन प्लॅन', 30, 4, true, false, false, 329.00, 'प्राधान्य स्लॉट')
on conflict (slug) do nothing;

insert into public.accessories (slug, name_en, name_mr, category_tag, compatible_vehicle_types, price, coins_cashback, stock_qty)
values
  ('car-perfume-citrus', 'Organic Gel Car Perfume', 'प्रीमियम कार परफ्यूम (सिट्रस)', 'Interior', array['hatchback','sedan','suv','muv'], 249.00, 35, 30),
  ('7d-luxury-mats', '7D Custom Floor Mats', '७D कस्टम कार फ्लोअर मॅट्स', 'Protection', array['suv','sedan','hatchback'], 1899.00, 200, 12),
  ('microfiber-kit', '800 GSM Microfiber Towel Pack', 'मायक्रोफायबर क्लॉथ सेट (३ नग)', 'Care', array['hatchback','sedan','suv','muv','commuter_bike','sports_bike'], 299.00, 45, 45),
  ('helmet-visor-polish', 'Helmet & Visor Anti-Fog Polish', 'हेल्मेट व वायझर पॉलिश स्प्रे', 'Bike Care', array['commuter_bike','sports_bike'], 199.00, 30, 25)
on conflict (slug) do nothing;

insert into public.promotional_offers (title_mr, message_mr, offer_type, bonus_coins, target_segment)
values
  ('प्री-बुकिंग कॅशबॅक ऑफर', '₹२०० च्या वॉशवर प्री-बुकिंग करा आणि २० Coins (₹२०) मिळवा! १० वॉश = २०० Coins = १ मोफत वॉश.', 'prebook', 20, 'all'),
  ('दुपारी १२–३ हॅपी अवर्स (2X Coins)', 'कमी गर्दीच्या वेळेत वॉश बुक केल्यास दुप्पट Coins मिळवा!', 'off_peak_2x', 40, 'all'),
  ('पावसाळा Underbody सीझनल ऑफर', 'अंडरबॉडी अँटी-रस्ट वॉशवर अतिरिक्त ३० Coins कॅशबॅक!', 'seasonal', 30, 'car_owners')
on conflict do nothing;
