-- Párrafo «Refuerzo (Luciano et al., 2009)» de las instrucciones (decidido con el usuario
-- el 2026-12-03): sin la palabra «elogio» y sin citar la opción de la tableta que se quitó;
-- el terapeuta adelgaza su refuerzo social, la tableta marca cada acierto.
begin;
update programas_base set instrucciones_terapeuta = regexp_replace(instrucciones_terapeuta,
  'Refuerzo \(Luciano et al\., 2009\): elogie[^\n]*',
  'Refuerzo (Luciano et al., 2009): refuerce de forma natural y variada («¡Eso es!», «¡Qué bien lo has pensado!») y, cuando el alumno ya acierte casi siempre, refuerce solo algunos aciertos; la tableta sigue marcando cada acierto con una estrella y un sonido. El objetivo es que relacionar bien llegue a ser reforzante por sí mismo.')
where instrucciones_terapeuta ~ 'Refuerzo \(Luciano et al\., 2009\): elogie';
update programas_alumno set instrucciones_terapeuta = regexp_replace(instrucciones_terapeuta,
  'Refuerzo \(Luciano et al\., 2009\): elogie[^\n]*',
  'Refuerzo (Luciano et al., 2009): refuerce de forma natural y variada («¡Eso es!», «¡Qué bien lo has pensado!») y, cuando el alumno ya acierte casi siempre, refuerce solo algunos aciertos; la tableta sigue marcando cada acierto con una estrella y un sonido. El objetivo es que relacionar bien llegue a ser reforzante por sí mismo.')
where instrucciones_terapeuta ~ 'Refuerzo \(Luciano et al\., 2009\): elogie';
commit;
