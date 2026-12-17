-- =====================================================================
--  ROSTER_access.xlsx — 52 ажилтны эрх (2026-12-17)
--  shift_setup.sql-ийн ДАРАА: SQL Editor → New query → буулгаад Run.
--  Дахин ажиллуулахад аюулгүй.
--   * Ээлж солилт: хэрэглэгчээр бүртгэнэ (алба, ээлжтэй), сургалтын хэсгийг
--     зөвхөн өөрийн албаар, засах эрхгүй харна
--   * LIF Board (otpclif.mn): зөвхөн харах (viewer). Одоо эрхтэй хүний эрхийг өөрчлөхгүй.
--  Нэвтрэх эрхийг (нууц үг) Supabase → Authentication → Users хэсэгт тусад нь үүсгэнэ.
-- =====================================================================
insert into public.rc_members (email, full_name, dept, roster, training_access, active, added_by) values
  ('jargalbat.g@premiumconcrete.mn', 'Jargalbat Gereljargal', 'HSE', 'C', true, true, 'ROSTER_access.xlsx'),
  ('munkherdene.b@premiumconcrete.mn', 'Munkherdene Batmunkh', 'HSE', 'C1', true, true, 'ROSTER_access.xlsx'),
  ('tengis.ga@premiumconcrete.mn', 'Tengis Ganbat', 'HSE', 'C1', true, true, 'ROSTER_access.xlsx'),
  ('tuguldur.chi@premiumconcrete.mn', 'Tuguldur Chinzorig', 'HSE', 'C', true, true, 'ROSTER_access.xlsx'),
  ('ulambayar.b@premiumconcrete.mn', 'Ulambayar Battsogt', 'HSE', 'C1', true, true, 'ROSTER_access.xlsx'),
  ('turbayar.o@premiumconcrete.mn', 'Turbayar Otgonbayar', 'HSE', 'C', true, true, 'ROSTER_access.xlsx'),
  ('lkhagvadorj.b@premiumconcrete.mn', 'Lkhagvadorj Batbaatar', 'CP', 'C1', true, true, 'ROSTER_access.xlsx'),
  ('enkhjin.e@premiumconcrete.mn', 'Enkhjin Enkhdavaa', 'CP', 'C', true, true, 'ROSTER_access.xlsx'),
  ('munkherdene.g@premiumconcrete.mn', 'Munkherdene Ganzorig', 'CP', 'A', true, true, 'ROSTER_access.xlsx'),
  ('bulgantamir.e@premiumconcrete.mn', 'Bulgantamir Enkhjargal', 'CP', 'A', true, true, 'ROSTER_access.xlsx'),
  ('banzragch.a@premiumconcrete.mn', 'Banzragch Altankhuyag', 'CP', 'A', true, true, 'ROSTER_access.xlsx'),
  ('davaasuren.e@premiumconcrete.mn', 'Davaasuren Enkh-Amgalan', 'CP', 'B', true, true, 'ROSTER_access.xlsx'),
  ('enkhmaa.o@premiumconcrete.mn', 'Enkhmaa Odgerel', 'CP', 'B', true, true, 'ROSTER_access.xlsx'),
  ('ganbayar.g@premiumconcrete.mn', 'Ganbayar Gantuya', 'CP', 'B', true, true, 'ROSTER_access.xlsx'),
  ('usukhbayar.ch@premiumconcrete.mn', 'Usukhbayar Chuluunkhuyag', 'BP', 'B', true, true, 'ROSTER_access.xlsx'),
  ('tsenguun.g@premiumconcrete.mn', 'Tsenguun Ganbolor', 'BP', 'C1', true, true, 'ROSTER_access.xlsx'),
  ('renchindash.a@premiumconcrete.mn', 'Renchindash Ariunbuyan', 'BP', 'A', true, true, 'ROSTER_access.xlsx'),
  ('khashchuluun.b@premiumconcrete.mn', 'Khashchuluun Batbayar', 'BP', 'A', true, true, 'ROSTER_access.xlsx'),
  ('bilguun.ch@premiumconcrete.mn', 'Bilguun Chuluunbaatar', 'BP', 'A', true, true, 'ROSTER_access.xlsx'),
  ('bayartsogt.a@premiumconcrete.mn', 'Bayartsogt Amgalan', 'BP', 'B', true, true, 'ROSTER_access.xlsx'),
  ('anand.b@premiumconcrete.mn', 'Anand Byambatsogt', 'BP', 'C', true, true, 'ROSTER_access.xlsx'),
  ('altanbayar.a@premiumconcrete.mn', 'Altanbayar Altangerel', 'BP', 'B', true, true, 'ROSTER_access.xlsx'),
  ('ugtakhbayar.t@premiumconcrete.mn', 'Ugtakhbayar Tumurpurev', 'QAQC', 'A', true, true, 'ROSTER_access.xlsx'),
  ('sukhdalai.g@premiumconcrete.mn', 'Sukhdalai Gantumur', 'QAQC', 'A', true, true, 'ROSTER_access.xlsx'),
  ('sanjsuren.s@premiumconcrete.mn', 'Sanjsuren Sodnomdorj', 'QAQC', 'C', true, true, 'ROSTER_access.xlsx'),
  ('khosbayar.o@premiumconcrete.mn', 'Khosbayar Otgontugs', 'QAQC', 'A', true, true, 'ROSTER_access.xlsx'),
  ('khatanbuuvei.b@premiumconcrete.mn', 'Khatanbuuvei Balt', 'QAQC', 'C', true, true, 'ROSTER_access.xlsx'),
  ('chinbat@premiumconcrete.mn', 'Chinbat Lkhagvasuren', 'QAQC', 'C1', true, true, 'ROSTER_access.xlsx'),
  ('byambadavaa.g@premiumconcrete.mn', 'Byambavaa Ganbat', 'QAQC', 'B', true, true, 'ROSTER_access.xlsx'),
  ('unurbold.b@premiumconcrete.mn', 'Unurbold Boldbaatar', 'MT', 'A', true, true, 'ROSTER_access.xlsx'),
  ('tsogerdene.b@premiumconcrete.mn', 'Tsog-Erdene Battugs', 'MT', 'B', true, true, 'ROSTER_access.xlsx'),
  ('otgonbayar.p@premiumconcrete.mn', 'Otgonbayar Purevsuren', 'MT', 'B', true, true, 'ROSTER_access.xlsx'),
  ('javzandulam.y@premiumconcrete.mn', 'Javzandulam Yondon', 'MT', 'B', true, true, 'ROSTER_access.xlsx'),
  ('erdenebayar.p@premiumconcrete.mn', 'Erdenebayar Purevsuren', 'MT', 'A', true, true, 'ROSTER_access.xlsx'),
  ('enkhmanlai.kh@premiumconcrete.mn', 'Enkhmanlai Khuyagbaatar', 'MT', 'B', true, true, 'ROSTER_access.xlsx'),
  ('delgerbat.u@premiumconcrete.mn', 'Delgerbat Unenburen', 'MT', 'A', true, true, 'ROSTER_access.xlsx'),
  ('battsooj.e@premiumconcrete.mn', 'Battsooj Enkhbat', 'MT', 'B', true, true, 'ROSTER_access.xlsx'),
  ('batkhishig.b@premiumconcrete.mn', 'Batkhishig Baljinnyam', 'MT', 'A', true, true, 'ROSTER_access.xlsx'),
  ('batjargal@premiumconcrete.mn', 'Batjargal Ragchaabazar', 'MT', 'B', true, true, 'ROSTER_access.xlsx'),
  ('tuguldur.kh@premiumconcrete.mn', 'Tuguldur Khatnbaatar', 'WH', 'C1', true, true, 'ROSTER_access.xlsx'),
  ('khuslen.i@premiumconcrete.mn', 'Khuslen Ichinnorov', 'WH', 'B', true, true, 'ROSTER_access.xlsx'),
  ('davaanyam.b@premiumconcrete.mn', 'Davaanyam Byambajav', 'WH', 'A', true, true, 'ROSTER_access.xlsx'),
  ('bulgantamir.b@premiumconcrete.mn', 'Bulgantamir Bekhbat', 'WH', 'C', true, true, 'ROSTER_access.xlsx'),
  ('anudari.e@premiumconcrete.mn', 'Anudari Enkh-Amgalan', 'WH', 'A', true, true, 'ROSTER_access.xlsx'),
  ('khayangarav@premiumconcrete.mn', 'Khayangarav Gayabazar', 'WH', 'B', true, true, 'ROSTER_access.xlsx'),
  ('minjinsor.b@premiumconcrete.mn', 'Minjinsor Baatar', 'HR', 'B', true, true, 'ROSTER_access.xlsx'),
  ('nominerdene.ba@premiumconcrete.mn', 'Nomin-Erdene Batsuuri', 'HR', 'A', true, true, 'ROSTER_access.xlsx'),
  ('khulan.ga@premiumconcrete.mn', 'Khulan Ganbold', 'HR', 'B', true, true, 'ROSTER_access.xlsx'),
  ('tergel.j@premiumconcrete.mn', 'Tergel Javkhlan', 'Admin', 'A', true, true, 'ROSTER_access.xlsx'),
  ('nomin.ba@premiumconcrete.mn', 'Nomin Bayanmunkh', 'Admin', 'C', true, true, 'ROSTER_access.xlsx'),
  ('khashchuluun.g@premiumconcrete.mn', 'Khashchuluun Ganbat', 'Admin', 'A', true, true, 'ROSTER_access.xlsx'),
  ('misheel.a@premiumconcrete.mn', 'Misheel Anar', 'Admin', 'C', true, true, 'ROSTER_access.xlsx')
on conflict (email) do update set full_name = excluded.full_name, dept = excluded.dept, roster = excluded.roster,
  training_access = true, active = true;

do $$ begin
  if to_regclass('public.lif_roles') is not null then
    insert into public.lif_roles (email, role, lif_only)
    select email, 'viewer', false from public.rc_members
    where email in ('jargalbat.g@premiumconcrete.mn', 'munkherdene.b@premiumconcrete.mn', 'tengis.ga@premiumconcrete.mn', 'tuguldur.chi@premiumconcrete.mn', 'ulambayar.b@premiumconcrete.mn', 'turbayar.o@premiumconcrete.mn', 'lkhagvadorj.b@premiumconcrete.mn', 'enkhjin.e@premiumconcrete.mn', 'munkherdene.g@premiumconcrete.mn', 'bulgantamir.e@premiumconcrete.mn', 'banzragch.a@premiumconcrete.mn', 'davaasuren.e@premiumconcrete.mn', 'enkhmaa.o@premiumconcrete.mn', 'ganbayar.g@premiumconcrete.mn', 'usukhbayar.ch@premiumconcrete.mn', 'tsenguun.g@premiumconcrete.mn', 'renchindash.a@premiumconcrete.mn', 'khashchuluun.b@premiumconcrete.mn', 'bilguun.ch@premiumconcrete.mn', 'bayartsogt.a@premiumconcrete.mn', 'anand.b@premiumconcrete.mn', 'altanbayar.a@premiumconcrete.mn', 'ugtakhbayar.t@premiumconcrete.mn', 'sukhdalai.g@premiumconcrete.mn', 'sanjsuren.s@premiumconcrete.mn', 'khosbayar.o@premiumconcrete.mn', 'khatanbuuvei.b@premiumconcrete.mn', 'chinbat@premiumconcrete.mn', 'byambadavaa.g@premiumconcrete.mn', 'unurbold.b@premiumconcrete.mn', 'tsogerdene.b@premiumconcrete.mn', 'otgonbayar.p@premiumconcrete.mn', 'javzandulam.y@premiumconcrete.mn', 'erdenebayar.p@premiumconcrete.mn', 'enkhmanlai.kh@premiumconcrete.mn', 'delgerbat.u@premiumconcrete.mn', 'battsooj.e@premiumconcrete.mn', 'batkhishig.b@premiumconcrete.mn', 'batjargal@premiumconcrete.mn', 'tuguldur.kh@premiumconcrete.mn', 'khuslen.i@premiumconcrete.mn', 'davaanyam.b@premiumconcrete.mn', 'bulgantamir.b@premiumconcrete.mn', 'anudari.e@premiumconcrete.mn', 'khayangarav@premiumconcrete.mn', 'minjinsor.b@premiumconcrete.mn', 'nominerdene.ba@premiumconcrete.mn', 'khulan.ga@premiumconcrete.mn', 'tergel.j@premiumconcrete.mn', 'nomin.ba@premiumconcrete.mn', 'khashchuluun.g@premiumconcrete.mn', 'misheel.a@premiumconcrete.mn')
    on conflict (email) do nothing;
  else
    raise notice 'lif_roles хүснэгт алга — LIF Board-ын lif_setup.sql-ийг эхлээд ажиллуулна уу';
  end if;
end $$;
