-- Dos opciones de programa (Luciano et al., 2009):
-- cruzar_formas: naming en las dos direcciones (6.1.2, «explore tantas combinaciones de entrenamiento
--   explícito y evaluación como pueda»): en los grupos impares se entrena como oyente y se prueba como
--   hablante; en los pares, al revés. Se activa en los programas de naming (2.3).
-- emparejamiento_respondiente: formato de entrenamiento observacional de tipo respondiente (apartado 5;
--   Leader, Barnes y Smeets, 1996): la tableta presenta la muestra y su pareja juntas, sin respuesta,
--   antes del test. Se activa en «Vincular Mutuamente Estímulos Arbitrarios» (2.2.1).
begin;
alter table programas_base add column if not exists cruzar_formas boolean not null default false;
alter table programas_alumno add column if not exists cruzar_formas boolean not null default false;
alter table programas_base add column if not exists emparejamiento_respondiente boolean not null default false;
alter table programas_alumno add column if not exists emparejamiento_respondiente boolean not null default false;

update programas_base set cruzar_formas = true
where clinica_id is null and activo and dominio_id = (select id from dominios_curriculo where nivel = 2 and numero = 3);
update programas_alumno pa set cruzar_formas = true from programas_base pb
where pb.id = pa.programa_base_id and pb.cruzar_formas;

update programas_base set emparejamiento_respondiente = true where clinica_id is null and nombre = 'Vincular Mutuamente Estímulos Arbitrarios';
update programas_alumno pa set emparejamiento_respondiente = true from programas_base pb
where pb.id = pa.programa_base_id and pb.emparejamiento_respondiente;
commit;
