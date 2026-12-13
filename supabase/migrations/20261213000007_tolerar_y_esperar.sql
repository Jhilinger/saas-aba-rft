-- Un programa por operante (decidido con el usuario el 2026-12-13):
-- 1) «Tolerar y Esperar» (1.4): la respuesta de tolerancia (Hanley y otros, 2014) con fases por
--    escalones: Permanecer sentado, Esperar sin tocar, Esperar turno, Aceptar un no y, opcional,
--    Situaciones necesarias. Sustituye a esos cinco programas (Contacto visual y Seguir visualmente
--    siguen en 1.1).
-- 2) «Copiar Números» pasa a ser la fase 2 de «Escribir Copiando» (copiar un texto es el mismo
--    operante con letras o con números).
-- Las copias que ya están en los PEI no se tocan.
begin;

-- Situaciones de cada fase (se usan 3; el terapeuta puede cambiarlas o añadir las suyas)
insert into modelos_banco (banco, fase, nombre, orden)
select b, f, n, o from (values
  ('tolerar', 'sentado', $t$Mesa de trabajo$t$, 1),
  ('tolerar', 'sentado', $t$Juego en la mesa$t$, 2),
  ('tolerar', 'sentado', $t$Comida$t$, 3),
  ('tolerar', 'sentado', $t$Cuento$t$, 4),
  ('tolerar', 'sentado', $t$Asamblea o corro$t$, 5),
  ('tolerar', 'sinTocar', $t$Juguete preferido$t$, 1),
  ('tolerar', 'sinTocar', $t$Comida preferida$t$, 2),
  ('tolerar', 'sinTocar', $t$Objeto nuevo$t$, 3),
  ('tolerar', 'sinTocar', $t$Pantalla$t$, 4),
  ('tolerar', 'turno', $t$Lanzar la pelota$t$, 1),
  ('tolerar', 'turno', $t$Juego de mesa$t$, 2),
  ('tolerar', 'turno', $t$Construir una torre$t$, 3),
  ('tolerar', 'turno', $t$Tobogán o columpio$t$, 4),
  ('tolerar', 'aceptarNo', $t$Juguete$t$, 1),
  ('tolerar', 'aceptarNo', $t$Comida$t$, 2),
  ('tolerar', 'aceptarNo', $t$Pantalla$t$, 3),
  ('tolerar', 'aceptarNo', $t$Salir o ir al patio$t$, 4),
  ('tolerar', 'situaciones', $t$Cortar las uñas$t$, 1),
  ('tolerar', 'situaciones', $t$Cepillar los dientes$t$, 2),
  ('tolerar', 'situaciones', $t$Cortar el pelo$t$, 3),
  ('tolerar', 'situaciones', $t$Lavar la cara$t$, 4),
  ('tolerar', 'situaciones', $t$Ponerse ropa nueva$t$, 5)
) as x(b, f, n, o)
where not exists (select 1 from modelos_banco where banco = 'tolerar');

insert into programas_base (
  id, nombre, tipo, area, dominio_id, orden, creado_por, visibilidad, formato_recogida, direccion_objetivo,
  ensayos_por_bloque, bloques_para_dominio, porcentaje_dominio, objetivo, materiales, instrucciones_terapeuta, ayudas_posibles
)
select
  'd4c8b2e6-5a1f-4b93-8e7d-1c6f3a9b5e20', 'Tolerar y Esperar', 'aba_clasico', d.codigo || ' · ' || d.nombre, d.id, 0,
  '05e99da2-9a42-4a08-85a1-1b11a7744fb5', 'clinica', 'ensayo_discreto', 'aumentar', 10, 2, 90,
  $t$El alumno tolera la demora y la negativa sin conducta problema: permanece sentado, espera sin tocar lo que quiere, espera su turno y acepta un «no» o un «ahora no» (con alternativa, esperando o sin alternativa). Si lo necesita, tolera además situaciones necesarias no preferidas (higiene, médico, peluquería). Cada fase avanza por escalones con las mismas situaciones; criterio de cada escalón: 90 % en 2 bloques seguidos.$t$,
  $t$- Cronómetro (la pantalla de toma de datos lo ofrece cuando el escalón es de tiempo).
- Lo que el alumno pide o prefiere, para esperar y para las negativas.
- Juegos por turnos.
- Reforzadores identificados en la evaluación de preferencias.$t$,
  $t$La app prepara los conjuntos y lleva el recorrido por fases: abra el conjunto que marca la hoja de ruta y tome datos como siempre. Cada fase va por escalones (más tiempo, más turnos o una negativa más difícil) con las mismas tres situaciones; al dominar un escalón, la app crea el siguiente.
1. Permanecer sentado: 30 s, 1 min, 3 min.
2. Esperar sin tocar: 3 s, 5 s, 10 s, 30 s.
3. Esperar turno: 1, 2 y 3 turnos.
4. Aceptar un no: con alternativa (poco preferido y muy preferido), «ahora no» esperando y «no» sin alternativa. Requiere que el alumno pida de forma estable («Mandos»). Conceda al menos 3 de cada 4 peticiones a lo largo del día.
A. Situaciones necesarias (opcional, se abre al superar la fase 1): acuerde con la familia las situaciones; pasos ver y tocar, acercarlo al cuerpo y hacerlo.
Marque «Lo hace» si cumple el escalón sin conducta problema. Nunca entregue lo que pedía como consecuencia de la conducta problema. Si en una situación el alumno ya cumple el escalón, lo dominará en dos bloques y la app pasará al siguiente.$t$,
  $t$- Refuerzo durante el intervalo en los escalones largos
- Anticipar con «primero… luego…»
- Alternativa visible al denegar
- Volver al escalón anterior si aparece escape intenso.$t$
from dominios_curriculo d where d.nivel = 1 and d.numero = 4
and not exists (select 1 from programas_base where id = 'd4c8b2e6-5a1f-4b93-8e7d-1c6f3a9b5e20');

-- Los números, al banco de Escribir Copiando (misma fase «digitos»)
update modelos_banco set banco = 'escribir' where banco = 'numeros' and fase = 'digitos';

update programas_base set
  objetivo = $t$El alumno copia con lápiz y papel, a partir de un modelo, vocales, números del 0 al 9, consonantes, sílabas y palabras en su tipo de letra (mayúscula de palo, minúscula escolar o ligada), con la forma y el orden de trazos correctos y dentro de la pauta. Se aprende en la tableta retirando la ayuda paso a paso. Criterio de cada fase: 80 % en una sonda en papel con toda su lista. Es la base motora de «Escribir Vocales y Sílabas», «Escribir Palabras» y «Escribir Números», donde el dictado se deriva.$t$,
  instrucciones_terapeuta = replace(instrucciones_terapeuta, $t$Diga solo «Copia», sin nombrar la letra: nombrarla es otro programa.$t$, $t$Fases: 1 vocales, 2 números del 0 al 9, 3 consonantes, 4 sílabas, 5 palabras. Diga solo «Copia», sin nombrar la letra ni el número: nombrarlos es otro programa.$t$)
where id = 'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52';

create temp table _antiguos on commit drop as
select p.id, case when p.nombre = 'Copiar Números' then 'a8d4f2b6-3c5e-4f71-9b2a-6e4c8d1f3b52'::uuid else 'd4c8b2e6-5a1f-4b93-8e7d-1c6f3a9b5e20'::uuid end as nuevo
from programas_base p
where p.activo and p.clinica_id is null
  and (p.id = 'b9e5a3c7-4d6f-4a82-8c3b-7f5d9e2a4c63'
    or p.nombre in ('Permanecer sentado', 'Esperar sin tocar', 'Esperar turno', 'Aceptar un No o un Ahora No', 'Tolerar Situaciones Necesarias'));

insert into requisitos_programa (programa_base_id, requisito_id)
select distinct r.programa_base_id, a.nuevo from requisitos_programa r join _antiguos a on a.id = r.requisito_id
where r.programa_base_id not in (select id from _antiguos) and r.programa_base_id <> a.nuevo
on conflict do nothing;

insert into evaluacion_item_programas (item_id, programa_base_id)
select distinct e.item_id, a.nuevo from evaluacion_item_programas e join _antiguos a on a.id = e.programa_base_id
on conflict do nothing;
delete from evaluacion_item_programas where programa_base_id in (select id from _antiguos);

delete from requisitos_programa where requisito_id in (select id from _antiguos) or programa_base_id in (select id from _antiguos);
update programas_base set activo = false where id in (select id from _antiguos);

-- Huecos de orden en 1.1, 1.4 y 4.2
update programas_base p set orden = x.n
from (
  select p.id, row_number() over (partition by p.dominio_id order by p.orden, p.nombre) as n
  from programas_base p join dominios_curriculo d on d.id = p.dominio_id
  where p.activo and p.clinica_id is null and p.orden > 0 and d.nivel || '.' || d.numero in ('1.1', '1.4', '4.2')
) x
where p.id = x.id and p.orden <> x.n;

commit;
