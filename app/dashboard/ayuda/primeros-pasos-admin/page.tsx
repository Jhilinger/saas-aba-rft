import Link from 'next/link'

export const metadata = {
  title: 'Primeros pasos como administrador — Ayuda Abacontext',
}

export default function PrimerosPasosAdminPage() {
  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-8 space-y-6">
      <Link href="/dashboard/ayuda" className="text-sm text-indigo-600 hover:underline">
        ← Volver a Ayuda
      </Link>

      <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Primeros pasos como administrador</h1>
      <p className="text-sm text-slate-500">
        Esta guía te lleva paso a paso desde que te registras hasta que tu clínica está lista para
        trabajar en el día a día.
      </p>

      <div className="space-y-6 text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">1. Invita a tu equipo de terapeutas</h2>
          <p>
            Ve a <Link href="/dashboard/equipo" className="text-indigo-600 hover:underline">Terapeutas</Link>{' '}
            y rellena el formulario con el nombre y email de cada terapeuta que trabaje en tu clínica.
            Recibirán un email de invitación para crear su contraseña y entrar por primera vez.
          </p>
          <p className="mt-2">
            Si tú mismo también atiendes a alumnos como terapeuta, activa el interruptor
            «También soy terapeuta» — esto añade la sección de trabajo diario (Mis Alumnos)
            a tu propio menú, sin necesitar una segunda cuenta.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">2. Da de alta a tus alumnos</h2>
          <p>
            Ve a <Link href="/dashboard/alumnos" className="text-indigo-600 hover:underline">Alumnos</Link>{' '}
            y crea una ficha por cada alumno. Solo necesitas su nombre (o iniciales, para proteger
            su identidad) y su fecha de nacimiento.
          </p>
          <p className="mt-2">
            Asigna al menos un terapeuta a cada alumno — puedes marcar uno como «principal» si
            trabajan varios terapeutas con el mismo alumno.
          </p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">3. Empieza el camino de cada alumno</h2>
          <p>
            Entra en la ficha de cada alumno: verás tres círculos (<strong>Naming</strong>,{' '}
            <strong>AARRing</strong> y <strong>Lectoescritura</strong>) con lo que lleva superado.
            Al tocar uno se abre el camino de esa área, con las fases de cada programa.
          </p>
          <p className="mt-2">
            Quien supervisa pulsa <strong>Empezar</strong> en el programa que toca y la app lo
            prepara con su primera fase.</p>
        </section>

        <section>
          <h2 className="mb-2 text-lg font-semibold text-slate-900">4. Ya está todo listo para trabajar</h2>
          <p>
            Con el equipo, los alumnos y el currículo configurados, tus terapeutas ya pueden entrar
            a tomar datos y hacer seguimiento del progreso. Como administrador,
            tú tienes visibilidad completa de toda la clínica desde el menú lateral.
          </p>
          <p className="mt-2">
            Las familias no tienen acceso a la aplicación: los terapeutas les entregan los informes y
            los gráficos impresos cuando lo consideran oportuno. Los informes «Para la familia» y el
            gráfico del recorrido de cada programa se pueden imprimir o descargar.
          </p>
        </section>
      </div>
    </div>
  )
}
