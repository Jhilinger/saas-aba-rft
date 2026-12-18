import Link from 'next/link'

export const metadata = {
  title: 'Tu día a día como terapeuta — Ayuda Abacontext',
}

export default function DiaADiaTerapeutaPage() {
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-8 space-y-6">
      <Link href="/dashboard/ayuda" className="text-sm text-indigo-600 hover:underline">
        ← Volver a Ayuda
      </Link>

      <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Tu día a día como terapeuta</h1>
      <p className="text-sm text-slate-500">
        Un recorrido por todo lo que usarás normalmente: la toma de datos y el seguimiento del
        progreso.
      </p>

      <div className="space-y-6 text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">1. Toma de datos en cada área</h2>
          <p>
            Entra en la ficha del alumno y toca uno de sus tres círculos (<strong>Naming</strong>,{' '}
            <strong>AARRing</strong> o <strong>Lectoescritura</strong>). Cada área muestra su camino,
            con las fases de cada programa y cuál toca ahora; con <strong>Trabajar</strong> abres la
            pantalla de toma de datos de ensayo discreto:
            presenta el estímulo, marca si la respuesta fue correcta, con ayuda, o incorrecta, y
            repite hasta completar el bloque.
          </p>
                    <p className="mt-2">
            Si el programa está en <strong>línea base</strong>, la toma de datos funciona igual pero
            no aplica ayudas ni criterio de dominio — es solo para ver el punto de partida antes de
            intervenir.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">2. Evaluación de preferencias (MSWO/MSW)</h2>
          <p>
            En <strong>Preferencias</strong> puedes hacer una evaluación formal de qué le motiva más
            al alumno, con 2 procedimientos: MSWO (el alumno elige entre varios ítems, el elegido se
            retira, y se repite) o MSW (parecido, pero los ítems no se retiran, y se repite un
            número fijo de rondas). Al terminar, puedes añadir automáticamente los 3 más preferidos
            al registro general de preferencias del alumno.
          </p>
                </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">3. Consulta el progreso</h2>
          <p>
            En <strong>Progreso</strong>, dentro de la ficha del alumno, ves de un vistazo cuánto
            ha avanzado en cada bloque y dominio del currículo. Al pulsar un dominio se despliegan
            sus programas, y desde cada uno accedes a su gráfico de evolución, con la línea base
            diferenciada de la intervención y la línea de tendencia.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">Resumen</h2>
          <p>
            Tu flujo típico de sesión: entra en el alumno → toca el área → trabaja la fase que toca. El Progreso y los
            gráficos se construyen solos a partir de los datos que vayas registrando.
          </p>
        </section>
      </div>
    </div>
  )
}