BEGIN;
DROP POLICY IF EXISTS tablero_carga_select ON storage.objects;
CREATE POLICY tablero_carga_select ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'media'
  AND (select auth.uid()) = 'ebedb6c0-4a71-4c44-8d52-5df9f58611b1'::uuid
  AND name ~ '^(lat_(lu|ma|mi|ju|vi|sa)_([1-9]|10)[.](jpg|mp4)|diario_manual_(los_tres|favoritos|mandrakazo|efemerides_[123]|numerazo)[.]jpg)$');
DROP POLICY IF EXISTS tablero_carga_insert ON storage.objects;
CREATE POLICY tablero_carga_insert ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'media'
  AND (select auth.uid()) = 'ebedb6c0-4a71-4c44-8d52-5df9f58611b1'::uuid
  AND name ~ '^(lat_(lu|ma|mi|ju|vi|sa)_([1-9]|10)[.](jpg|mp4)|diario_manual_(los_tres|favoritos|mandrakazo|efemerides_[123]|numerazo)[.]jpg)$');
DROP POLICY IF EXISTS tablero_carga_update ON storage.objects;
CREATE POLICY tablero_carga_update ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'media'
  AND (select auth.uid()) = 'ebedb6c0-4a71-4c44-8d52-5df9f58611b1'::uuid
  AND name ~ '^(lat_(lu|ma|mi|ju|vi|sa)_([1-9]|10)[.](jpg|mp4)|diario_manual_(los_tres|favoritos|mandrakazo|efemerides_[123]|numerazo)[.]jpg)$')
WITH CHECK (bucket_id = 'media'
  AND (select auth.uid()) = 'ebedb6c0-4a71-4c44-8d52-5df9f58611b1'::uuid
  AND name ~ '^(lat_(lu|ma|mi|ju|vi|sa)_([1-9]|10)[.](jpg|mp4)|diario_manual_(los_tres|favoritos|mandrakazo|efemerides_[123]|numerazo)[.]jpg)$');
COMMIT;
