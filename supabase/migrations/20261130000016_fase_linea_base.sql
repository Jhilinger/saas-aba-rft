-- Sonda de línea base de la transformación de funciones: se pasa el test de
-- transformación antes de entrenar, para comprobar que el alumno no responde
-- ya por otra vía. Se guarda como fase propia y no cuenta para el dominio.
alter type fase_rft add value if not exists 'linea_base';
