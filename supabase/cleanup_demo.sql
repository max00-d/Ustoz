-- =====================================================================
-- EduGrow — eski namuna (demo) ustoz va o'quvchilarni o'chirish. Siz qo'shganlar qoladi.
-- Supabase Dashboard → SQL Editor → New query → joylab, "Run" ni bosing. Bir marta yetarli.
-- =====================================================================

-- Namuna ustozlar
delete from public.teachers where (name, subject) in (values
  ('Aziz Karimov', 'Dasturlash'),
  ('Malika Yusupova', 'UX Dizayn'),
  ('Jasur Toshmatov', 'Informatika nazariyasi'),
  ('Dilnoza Rahimova', 'Raqamli marketing'),
  ('Shahzoda Ergasheva', 'Ingliz tili'),
  ('Bekzod Nurmatov', 'Matematika'),
  ('Madina Zokirova', 'Biologiya'),
  ('Sardor Aliyev', 'Kimyo'),
  ('Nilufar Qodirova', 'Fizika'),
  ('Otabek Saidov', 'Tarix'),
  ('Gulnora Ismoilova', 'Ona tili'),
  ('Rustam Xolmatov', 'Geografiya'),
  ('Kamola Abdullayeva', 'Rus tili'),
  ('Javohir Mirzayev', 'Robototexnika'),
  ('Sevara Hamidova', 'Grafik dizayn'),
  ('Ulug''bek Nazarov', 'Algoritmlar'),
  ('Feruza Tursunova', 'Psixologiya'),
  ('Akmal Sobirov', 'Ma''lumotlar bazasi')
);

-- Namuna o'quvchilar
delete from public.students where (name, group_name) in (values
  ('Bobur Sodiqov', 'IT-101'),
  ('Oyna Valiyeva', 'DZ-204'),
  ('Doniyor Rasulov', 'MT-110'),
  ('Zarina Olimova', 'EN-302'),
  ('Sherzod Qosimov', 'IT-101'),
  ('Mohira Jo''rayeva', 'MK-115'),
  ('Islom Ahmedov', 'IT-205')
);
