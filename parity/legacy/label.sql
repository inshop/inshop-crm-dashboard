-- The one label of the fixed data. The snapshot has no label, and the label pages need one.
INSERT INTO public.label (id, name, created_at, updated_at, created_by, updated_by, is_active)
VALUES (1, 'Demo label', '2026-01-15 12:00:00', '2026-01-15 12:00:00', NULL, NULL, true);
SELECT pg_catalog.setval('public.label_id_seq', 1, true);
