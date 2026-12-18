-- Fases que el terapeuta da por superadas en los programas con fases de gestión manual
-- (Imitación motora desde el 2026-12-18): cada fase es una ficha con sus conjuntos, que crea el
-- terapeuta, y su gráfico. null = aún no se ha tocado: cuentan las fases que el motor automático
-- dio por superadas con sus sondeos
alter table public.programas_alumno add column if not exists fases_superadas text[];
