-- Forma de respuesta de cada ensayo (oyente o hablante): en los pasos que mezclan
-- ensayos de oyente y de hablante en el mismo bloque (Luciano et al., 2009: «entremezcle
-- respuestas como hablante y oyente»). Vacío: la del bloque.
alter table ensayos_rft_detalle add column if not exists forma_respuesta text check (forma_respuesta in ('oyente', 'hablante'));
