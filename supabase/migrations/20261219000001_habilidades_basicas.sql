-- Nueva área «Habilidades básicas» (decidido con el usuario el 2026-12-19): imitación motora,
-- imitación vocal y seguir instrucciones no son naming y confundían dentro de esa área (el
-- responder como oyente ya está dentro de Aprender a Nombrar). Se recuperan además los programas
-- con fases retirados el 2026-12-16 (Responder e Iniciar la atención conjunta, Tolerar y esperar,
-- Pedir e Igualar), con sus fases y bancos tal como estaban: queda sin efecto la decisión de dejar
-- el currículo solo en RFT avanzado con estas habilidades como prerrequisitos indicados.
--   6 Habilidades básicas (H): H1 Responder a la atención conjunta · H2 Iniciar la atención conjunta
--     · H3 Tolerar y esperar · H4 Pedir · H5 Igualar · H6 Imitación generalizada · H7 Imitación
--     vocal · H8 Seguir instrucciones (antes «Oyente Generalizado»)
--   2 Naming (N): N1 Aprender a Nombrar
-- Cada dominio sigue siendo el hueco de un solo programa (código = letra y número).
begin;

insert into niveles_curriculo (numero, nombre, subtitulo, letra)
values (6, 'Habilidades básicas', null, 'H')
on conflict (numero) do update set nombre = excluded.nombre, subtitulo = excluded.subtitulo, letra = excluded.letra;

-- Los tres de Naming pasan al nivel 6 (se mueven sus dominios: los programas van con ellos)
update dominios_curriculo set nivel = 6, numero = 6 where nivel = 2 and numero = 1; -- Imitación Generalizada
update dominios_curriculo set nivel = 6, numero = 7 where nivel = 2 and numero = 2; -- Imitación Vocal Generalizada
update dominios_curriculo set nivel = 6, numero = 8, nombre = 'Seguir Instrucciones' where nivel = 2 and numero = 3; -- Oyente Generalizado
update dominios_curriculo set numero = 1 where nivel = 2 and numero = 4; -- Aprender a Nombrar → N1
update niveles_curriculo set subtitulo = 'Aprender a nombrar' where numero = 2;

update programas_base set nombre = 'Seguir Instrucciones' where id = 'c3a9e6d2-4b1f-4f7a-8e25-6d0b9a1c3f27';
update programas_alumno set nombre = 'Seguir Instrucciones'
where programa_base_id = 'c3a9e6d2-4b1f-4f7a-8e25-6d0b9a1c3f27' and nombre = 'Oyente Generalizado';

-- Los cinco recuperados: un dominio nuevo para cada uno (sus dominios antiguos del nivel 1 se
-- quedan con los demás programas retirados)
insert into dominios_curriculo (nivel, numero, nombre) values
  (6, 1, 'Responder a la Atención Conjunta'),
  (6, 2, 'Iniciar la Atención Conjunta'),
  (6, 3, 'Tolerar y Esperar'),
  (6, 4, 'Pedir'),
  (6, 5, 'Igualar');
update programas_base p set dominio_id = d.id, activo = true
from dominios_curriculo d
where d.nivel = 6 and p.clinica_id is null and (
  (d.numero = 1 and p.id = 'e7a3c9d1-2f6b-4c84-9a5e-3b8d1f7c2a61') or
  (d.numero = 2 and p.id = 'f2b6d8e4-7c1a-4d95-8b3f-6a9e2c5d1b72') or
  (d.numero = 3 and p.id = 'd4c8b2e6-5a1f-4b93-8e7d-1c6f3a9b5e20') or
  (d.numero = 4 and p.id = 'a3e9c5b1-8d2f-4a76-9c14-5b7e3d9f2c83') or
  (d.numero = 5 and p.id = 'e5b8c2a4-7d1f-4c39-a6e0-2f9d4b7c1e38'));

-- Como en la migración de los módulos: posición 1, área con el código y orden de las copias
update programas_base p set orden = 1
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel in (2, 6) and p.activo and p.clinica_id is null and p.orden is distinct from 1;
update programas_base p set area = n.letra || d.numero || ' · ' || n.nombre
from dominios_curriculo d join niveles_curriculo n on n.numero = d.nivel
where d.id = p.dominio_id and d.nivel in (2, 6) and p.activo and p.clinica_id is null;
update programas_alumno pa set orden = d.nivel * 100000 + d.numero * 1000 + pb.orden
from programas_base pb join dominios_curriculo d on d.id = pb.dominio_id
where pb.id = pa.programa_base_id and pb.clinica_id is null and d.nivel in (2, 6) and pb.orden is not null
  and pa.orden is distinct from d.nivel * 100000 + d.numero * 1000 + pb.orden;
update programas_alumno pa set area = pb.area
from programas_base pb join dominios_curriculo d on d.id = pb.dominio_id
where pb.id = pa.programa_base_id and pb.activo and pb.clinica_id is null and d.nivel in (2, 6);
commit;
