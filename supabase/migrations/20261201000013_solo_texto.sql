-- Programas en solo texto: la consigna y las opciones se ven escritas y no suena
-- nada; el terapeuta lee la frase (como oyente el alumno toca la opción; como
-- hablante responde y el terapeuta marca). Sustituye a la regla por nombre
-- (nivel 3 salvo «Abstraer Claves») y se extiende al nivel 4.
begin;
alter table programas_base add column if not exists solo_texto boolean not null default false;
alter table programas_alumno add column if not exists solo_texto boolean not null default false;

update programas_base p set solo_texto = true
from dominios_curriculo d
where d.id = p.dominio_id and p.tipo = 'rft' and d.nivel in (3, 4) and p.nombre not like 'Abstraer Claves%';

update programas_alumno a set solo_texto = b.solo_texto
from programas_base b where b.id = a.programa_base_id;
commit;
