-- fecha_dominio de programas_alumno no la rellenaba nada: la pestaña «Resumen» la usa para la evolución
-- (programas dominados por mes). Se apunta al pasar a dominado o mantenimiento y se borra si vuelve a
-- adquisición o pausa. Para los ya dominados, la fecha de su último bloque (o la de alta del programa).
create or replace function poner_fecha_dominio() returns trigger language plpgsql as $$
begin
  if new.estado in ('dominado', 'mantenimiento') then
    if new.fecha_dominio is null then new.fecha_dominio := current_date; end if;
  else
    new.fecha_dominio := null;
  end if;
  return new;
end $$;

drop trigger if exists programas_alumno_fecha_dominio on programas_alumno;
create trigger programas_alumno_fecha_dominio before insert or update of estado on programas_alumno
  for each row execute function poner_fecha_dominio();

update programas_alumno pa set fecha_dominio = coalesce(
  (select max(b.fecha)::date from bloques_ensayo_rft b where b.programa_alumno_id = pa.id),
  (select max(b.fecha)::date from bloques_ensayo b join conjuntos_estimulos_alumno c on c.id = b.conjunto_id where c.programa_alumno_id = pa.id),
  pa.created_at::date)
where pa.estado in ('dominado', 'mantenimiento') and pa.fecha_dominio is null;
