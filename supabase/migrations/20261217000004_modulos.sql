-- El currículo pasa a cuatro módulos (decidido con el usuario el 2026-12-17): Naming → Operantes
-- Relacionales, y Lectura y Escritura en paralelo según el avance. Cada módulo es un nivel, con una
-- letra (N, R, L, E). Cada dominio tiene un solo programa, así que el dominio hace de «hueco» del
-- programa: el código es la letra y el número (N1–N4, R1–R12, L1, E1) y el dominio se llama como su
-- programa. En la vista no hay dominios.
--   2 Naming (N) · 3 Operantes Relacionales (R) · 4 Lectura (L) · 5 Escritura (E)
-- El nivel 1 guarda solo los dominios de los programas retirados: no se ve.
begin;
alter table niveles_curriculo add column if not exists letra text;

-- Dominios sin programas activos al nivel 1 (números libres a partir del 90)
update dominios_curriculo set nivel = 1, numero = 93 where nivel = 4 and numero = 3; -- Matemáticas
update dominios_curriculo set nivel = 1, numero = 94 + numero where nivel = 5;      -- 5.1–5.3 → 1.95–1.97
update dominios_curriculo set nivel = 5, numero = 1 where nivel = 4 and numero = 2;  -- Escritura → E1

update niveles_curriculo set nombre = 'Fuera del currículo', subtitulo = 'Programas retirados', letra = null where numero = 1;
update niveles_curriculo set nombre = 'Naming', letra = 'N', subtitulo = 'Imitación generalizada, oyente generalizado y naming' where numero = 2;
update niveles_curriculo set nombre = 'Operantes Relacionales', letra = 'R', subtitulo = 'Cognición' where numero = 3;
update niveles_curriculo set nombre = 'Lectura', letra = 'L', subtitulo = null where numero = 4;
update niveles_curriculo set nombre = 'Escritura', letra = 'E', subtitulo = null where numero = 5;

-- El dominio se llama como su programa (uno por dominio)
update dominios_curriculo d set nombre = p.nombre
from programas_base p
where p.dominio_id = d.id and p.activo and p.clinica_id is null and d.nivel between 2 and 5
  and (select count(*) from programas_base x where x.dominio_id = d.id and x.activo and x.clinica_id is null) = 1;

-- Programas de cada hueco en la posición 1
update programas_base p set orden = 1
from dominios_curriculo d
where d.id = p.dominio_id and d.nivel between 2 and 5 and p.activo and p.clinica_id is null and p.orden is distinct from 1;

update programas_base p set area = n.letra || d.numero || ' · ' || n.nombre
from dominios_curriculo d join niveles_curriculo n on n.numero = d.nivel
where d.id = p.dominio_id and d.nivel between 2 and 5 and p.activo and p.clinica_id is null;

-- Orden de las copias de los PEI (código y posición)
update programas_alumno pa set orden = d.nivel * 100000 + d.numero * 1000 + pb.orden
from programas_base pb join dominios_curriculo d on d.id = pb.dominio_id
where pb.id = pa.programa_base_id and pb.clinica_id is null and pb.orden is not null
  and pa.orden is distinct from d.nivel * 100000 + d.numero * 1000 + pb.orden;
update programas_alumno pa set area = pb.area
from programas_base pb join dominios_curriculo d on d.id = pb.dominio_id
where pb.id = pa.programa_base_id and pb.activo and pb.clinica_id is null and d.nivel between 2 and 5;
commit;
