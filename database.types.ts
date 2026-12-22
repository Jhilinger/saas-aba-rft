export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      alumno_familia: {
        Row: {
          alumno_id: string
          perfil_id: string
        }
        Insert: {
          alumno_id: string
          perfil_id: string
        }
        Update: {
          alumno_id?: string
          perfil_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumno_familia_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alumno_familia_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      alumno_terapeuta: {
        Row: {
          alumno_id: string
          created_at: string
          es_principal: boolean
          terapeuta_id: string
        }
        Insert: {
          alumno_id: string
          created_at?: string
          es_principal?: boolean
          terapeuta_id: string
        }
        Update: {
          alumno_id?: string
          created_at?: string
          es_principal?: boolean
          terapeuta_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "alumno_terapeuta_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alumno_terapeuta_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      alumnos: {
        Row: {
          activo: boolean
          avatar: string | null
          clinica_id: string
          created_at: string
          fecha_nacimiento: string
          id: string
          nombre_anonimizado: string
          refuerzo_tableta: Json | null
        }
        Insert: {
          activo?: boolean
          avatar?: string | null
          clinica_id: string
          created_at?: string
          fecha_nacimiento: string
          id?: string
          nombre_anonimizado: string
          refuerzo_tableta?: Json | null
        }
        Update: {
          activo?: boolean
          avatar?: string | null
          clinica_id?: string
          created_at?: string
          fecha_nacimiento?: string
          id?: string
          nombre_anonimizado?: string
          refuerzo_tableta?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "alumnos_clinica_id_fkey"
            columns: ["clinica_id"]
            isOneToOne: false
            referencedRelation: "clinicas"
            referencedColumns: ["id"]
          },
        ]
      }
      biblioteca_imagenes: {
        Row: {
          categoria: string
          clinica_id: string | null
          concepto: string
          created_at: string
          descripcion: string | null
          ejemplar: string
          id: string
          modelo: string | null
          nombre: string
          prompt: string | null
          ruta: string
          uso: string
        }
        Insert: {
          categoria: string
          clinica_id?: string | null
          concepto: string
          created_at?: string
          descripcion?: string | null
          ejemplar: string
          id?: string
          modelo?: string | null
          nombre: string
          prompt?: string | null
          ruta: string
          uso: string
        }
        Update: {
          categoria?: string
          clinica_id?: string | null
          concepto?: string
          created_at?: string
          descripcion?: string | null
          ejemplar?: string
          id?: string
          modelo?: string | null
          nombre?: string
          prompt?: string | null
          ruta?: string
          uso?: string
        }
        Relationships: [
          {
            foreignKeyName: "biblioteca_imagenes_clinica_id_fkey"
            columns: ["clinica_id"]
            isOneToOne: false
            referencedRelation: "clinicas"
            referencedColumns: ["id"]
          },
        ]
      }
      bloques_analisis_tareas: {
        Row: {
          fecha: string
          id: string
          notas: string | null
          programa_alumno_id: string
          terapeuta_id: string
        }
        Insert: {
          fecha?: string
          id?: string
          notas?: string | null
          programa_alumno_id: string
          terapeuta_id: string
        }
        Update: {
          fecha?: string
          id?: string
          notas?: string | null
          programa_alumno_id?: string
          terapeuta_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bloques_analisis_tareas_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bloques_analisis_tareas_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bloques_duracion: {
        Row: {
          duracion_sesion_segundos: number
          duracion_total_conducta_segundos: number
          fase: string
          fecha: string
          id: string
          notas: string | null
          numero_episodios: number
          porcentaje: number | null
          programa_alumno_id: string
          terapeuta_id: string | null
        }
        Insert: {
          duracion_sesion_segundos: number
          duracion_total_conducta_segundos: number
          fase?: string
          fecha?: string
          id?: string
          notas?: string | null
          numero_episodios?: number
          porcentaje?: number | null
          programa_alumno_id: string
          terapeuta_id?: string | null
        }
        Update: {
          duracion_sesion_segundos?: number
          duracion_total_conducta_segundos?: number
          fase?: string
          fecha?: string
          id?: string
          notas?: string | null
          numero_episodios?: number
          porcentaje?: number | null
          programa_alumno_id?: string
          terapeuta_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bloques_duracion_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bloques_duracion_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bloques_ensayo: {
        Row: {
          aciertos: number
          aciertos_por_minuto: number | null
          conjunto_id: string
          duracion_segundos: number | null
          fase: string
          fecha: string
          id: string
          latencia_media_ms: number | null
          modo: string
          notas: string | null
          porcentaje: number | null
          terapeuta_id: string
          total_ensayos: number
        }
        Insert: {
          aciertos?: number
          aciertos_por_minuto?: number | null
          conjunto_id: string
          duracion_segundos?: number | null
          fase?: string
          fecha?: string
          id?: string
          latencia_media_ms?: number | null
          modo?: string
          notas?: string | null
          porcentaje?: number | null
          terapeuta_id: string
          total_ensayos?: number
        }
        Update: {
          aciertos?: number
          aciertos_por_minuto?: number | null
          conjunto_id?: string
          duracion_segundos?: number | null
          fase?: string
          fecha?: string
          id?: string
          latencia_media_ms?: number | null
          modo?: string
          notas?: string | null
          porcentaje?: number | null
          terapeuta_id?: string
          total_ensayos?: number
        }
        Relationships: [
          {
            foreignKeyName: "bloques_ensayo_conjunto_id_fkey"
            columns: ["conjunto_id"]
            isOneToOne: false
            referencedRelation: "conjuntos_estimulos_alumno"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bloques_ensayo_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bloques_ensayo_rft: {
        Row: {
          aciertos: number
          aciertos_por_minuto: number | null
          apoyo_visual: boolean
          demora_minutos: number | null
          con_texto: boolean
          controles_aciertos: number
          controles_total: number
          duracion_segundos: number | null
          fase: Database["public"]["Enums"]["fase_rft"]
          fecha: string
          forma_respuesta: string
          grupo: string | null
          id: string
          latencia_media_ms: number | null
          modo: string
          notas: string | null
          num_comparativos: number
          porcentaje: number | null
          posicion_destino: string | null
          posicion_origen: string | null
          programa_alumno_id: string
          sin_error: Json | null
          terapeuta_id: string
          total_ensayos: number
        }
        Insert: {
          aciertos?: number
          aciertos_por_minuto?: number | null
          apoyo_visual?: boolean
          demora_minutos?: number | null
          con_texto?: boolean
          controles_aciertos?: number
          controles_total?: number
          duracion_segundos?: number | null
          fase: Database["public"]["Enums"]["fase_rft"]
          fecha?: string
          forma_respuesta?: string
          grupo?: string | null
          id?: string
          latencia_media_ms?: number | null
          modo?: string
          notas?: string | null
          num_comparativos?: number
          porcentaje?: number | null
          posicion_destino?: string | null
          posicion_origen?: string | null
          programa_alumno_id: string
          sin_error?: Json | null
          terapeuta_id: string
          total_ensayos?: number
        }
        Update: {
          aciertos?: number
          aciertos_por_minuto?: number | null
          apoyo_visual?: boolean
          demora_minutos?: number | null
          con_texto?: boolean
          controles_aciertos?: number
          controles_total?: number
          duracion_segundos?: number | null
          fase?: Database["public"]["Enums"]["fase_rft"]
          fecha?: string
          forma_respuesta?: string
          grupo?: string | null
          id?: string
          latencia_media_ms?: number | null
          modo?: string
          notas?: string | null
          num_comparativos?: number
          porcentaje?: number | null
          posicion_destino?: string | null
          posicion_origen?: string | null
          programa_alumno_id?: string
          sin_error?: Json | null
          terapeuta_id?: string
          total_ensayos?: number
        }
        Relationships: [
          {
            foreignKeyName: "bloques_ensayo_rft_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bloques_ensayo_rft_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bloques_intervalo: {
        Row: {
          duracion_intervalo_segundos: number
          fase: string
          fecha: string
          id: string
          intervalos_con_conducta: number
          notas: string | null
          porcentaje: number | null
          programa_alumno_id: string
          terapeuta_id: string | null
          tipo_intervalo: string
          total_intervalos: number
        }
        Insert: {
          duracion_intervalo_segundos: number
          fase?: string
          fecha?: string
          id?: string
          intervalos_con_conducta: number
          notas?: string | null
          porcentaje?: number | null
          programa_alumno_id: string
          terapeuta_id?: string | null
          tipo_intervalo?: string
          total_intervalos: number
        }
        Update: {
          duracion_intervalo_segundos?: number
          fase?: string
          fecha?: string
          id?: string
          intervalos_con_conducta?: number
          notas?: string | null
          porcentaje?: number | null
          programa_alumno_id?: string
          terapeuta_id?: string | null
          tipo_intervalo?: string
          total_intervalos?: number
        }
        Relationships: [
          {
            foreignKeyName: "bloques_intervalo_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bloques_intervalo_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bloques_latencia: {
        Row: {
          fase: string
          fecha: string
          id: string
          latencia_media_segundos: number | null
          latencia_total_segundos: number
          notas: string | null
          numero_ensayos: number
          programa_alumno_id: string
          terapeuta_id: string | null
        }
        Insert: {
          fase?: string
          fecha?: string
          id?: string
          latencia_media_segundos?: number | null
          latencia_total_segundos: number
          notas?: string | null
          numero_ensayos: number
          programa_alumno_id: string
          terapeuta_id?: string | null
        }
        Update: {
          fase?: string
          fecha?: string
          id?: string
          latencia_media_segundos?: number | null
          latencia_total_segundos?: number
          notas?: string | null
          numero_ensayos?: number
          programa_alumno_id?: string
          terapeuta_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bloques_latencia_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bloques_latencia_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      bloques_tasa: {
        Row: {
          duracion_observacion_segundos: number
          fase: string
          fecha: string
          id: string
          notas: string | null
          numero_ocurrencias: number
          programa_alumno_id: string
          tasa_por_minuto: number | null
          terapeuta_id: string | null
        }
        Insert: {
          duracion_observacion_segundos: number
          fase?: string
          fecha?: string
          id?: string
          notas?: string | null
          numero_ocurrencias: number
          programa_alumno_id: string
          tasa_por_minuto?: number | null
          terapeuta_id?: string | null
        }
        Update: {
          duracion_observacion_segundos?: number
          fase?: string
          fecha?: string
          id?: string
          notas?: string | null
          numero_ocurrencias?: number
          programa_alumno_id?: string
          tasa_por_minuto?: number | null
          terapeuta_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bloques_tasa_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bloques_tasa_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clases_rft: {
        Row: {
          consignas: Json | null
          created_at: string
          estado: Database["public"]["Enums"]["estado_programa_alumno"]
          generado: Json | null
          grupo: string
          id: string
          nombre: string
          opciones_por_fase: Json
          programa_alumno_id: string
          respuestas_esperadas: Json
          tipo_relacion: Database["public"]["Enums"]["tipo_relacion_rft"]
        }
        Insert: {
          consignas?: Json | null
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_programa_alumno"]
          generado?: Json | null
          grupo?: string
          id?: string
          nombre: string
          opciones_por_fase?: Json
          programa_alumno_id: string
          respuestas_esperadas?: Json
          tipo_relacion: Database["public"]["Enums"]["tipo_relacion_rft"]
        }
        Update: {
          consignas?: Json | null
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_programa_alumno"]
          generado?: Json | null
          grupo?: string
          id?: string
          nombre?: string
          opciones_por_fase?: Json
          programa_alumno_id?: string
          respuestas_esperadas?: Json
          tipo_relacion?: Database["public"]["Enums"]["tipo_relacion_rft"]
        }
        Relationships: [
          {
            foreignKeyName: "clases_rft_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
        ]
      }
      clases_rft_base: {
        Row: {
          consignas: Json | null
          generado: Json | null
          grupo: string
          id: string
          nombre: string
          opciones_por_fase: Json
          orden: number | null
          programa_base_id: string
          respuestas_esperadas: Json
        }
        Insert: {
          consignas?: Json | null
          generado?: Json | null
          grupo?: string
          id?: string
          nombre: string
          opciones_por_fase?: Json
          orden?: number | null
          programa_base_id: string
          respuestas_esperadas?: Json
        }
        Update: {
          consignas?: Json | null
          generado?: Json | null
          grupo?: string
          id?: string
          nombre?: string
          opciones_por_fase?: Json
          orden?: number | null
          programa_base_id?: string
          respuestas_esperadas?: Json
        }
        Relationships: [
          {
            foreignKeyName: "clases_rft_base_programa_base_id_fkey"
            columns: ["programa_base_id"]
            isOneToOne: false
            referencedRelation: "programas_base"
            referencedColumns: ["id"]
          },
        ]
      }
      clinicas: {
        Row: {
          activa: boolean
          ciudad: string | null
          created_at: string
          diseno_pei: string
          escalon: string | null
          estado_suscripcion: string
          id: string
          idioma: string
          logo_url: string | null
          moneda: string
          nombre: string
          pais: string
          pais_codigo: string | null
          precio_fijo_mensual: number
          precio_por_alumno: number
          sin_facturacion: boolean
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          stripe_subscription_item_alumno_id: string | null
          telefono: string | null
          terminos_aceptados_at: string | null
          tipo: string
        }
        Insert: {
          activa?: boolean
          ciudad?: string | null
          created_at?: string
          diseno_pei?: string
          escalon?: string | null
          estado_suscripcion?: string
          id?: string
          idioma?: string
          logo_url?: string | null
          moneda?: string
          nombre: string
          pais?: string
          pais_codigo?: string | null
          precio_fijo_mensual?: number
          precio_por_alumno?: number
          sin_facturacion?: boolean
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          stripe_subscription_item_alumno_id?: string | null
          telefono?: string | null
          terminos_aceptados_at?: string | null
          tipo?: string
        }
        Update: {
          activa?: boolean
          ciudad?: string | null
          created_at?: string
          diseno_pei?: string
          escalon?: string | null
          estado_suscripcion?: string
          id?: string
          idioma?: string
          logo_url?: string | null
          moneda?: string
          nombre?: string
          pais?: string
          pais_codigo?: string | null
          precio_fijo_mensual?: number
          precio_por_alumno?: number
          sin_facturacion?: boolean
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          stripe_subscription_item_alumno_id?: string | null
          telefono?: string | null
          terminos_aceptados_at?: string | null
          tipo?: string
        }
        Relationships: []
      }
      conjuntos_estimulos_alumno: {
        Row: {
          paso: Json | null
          actividad_tablet: Json | null
          conjunto_base_id: string | null
          created_at: string
          estado: Database["public"]["Enums"]["estado_programa_alumno"]
          id: string
          nombre: string
          orden: number
          programa_alumno_id: string
        }
        Insert: {
          paso?: Json | null
          actividad_tablet?: Json | null
          conjunto_base_id?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_programa_alumno"]
          id?: string
          nombre: string
          orden?: number
          programa_alumno_id: string
        }
        Update: {
          paso?: Json | null
          actividad_tablet?: Json | null
          conjunto_base_id?: string | null
          created_at?: string
          estado?: Database["public"]["Enums"]["estado_programa_alumno"]
          id?: string
          nombre?: string
          orden?: number
          programa_alumno_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conjuntos_estimulos_alumno_conjunto_base_id_fkey"
            columns: ["conjunto_base_id"]
            isOneToOne: false
            referencedRelation: "conjuntos_estimulos_base"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conjuntos_estimulos_alumno_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
        ]
      }
      conjuntos_estimulos_base: {
        Row: {
          actividad_tablet: Json | null
          created_at: string
          id: string
          nombre: string
          orden: number
          programa_base_id: string
        }
        Insert: {
          actividad_tablet?: Json | null
          created_at?: string
          id?: string
          nombre: string
          orden?: number
          programa_base_id: string
        }
        Update: {
          actividad_tablet?: Json | null
          created_at?: string
          id?: string
          nombre?: string
          orden?: number
          programa_base_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conjuntos_estimulos_base_programa_base_id_fkey"
            columns: ["programa_base_id"]
            isOneToOne: false
            referencedRelation: "programas_base"
            referencedColumns: ["id"]
          },
        ]
      }
      dominio_rft_fases: {
        Row: {
          dominado: boolean
          fase: Database["public"]["Enums"]["fase_rft"]
          forma_respuesta: string
          grupo: string
          posicion_destino: string
          posicion_origen: string
          programa_alumno_id: string
          updated_at: string
          via_entrenamiento: boolean
        }
        Insert: {
          dominado?: boolean
          fase: Database["public"]["Enums"]["fase_rft"]
          forma_respuesta?: string
          grupo: string
          posicion_destino: string
          posicion_origen: string
          programa_alumno_id: string
          updated_at?: string
          via_entrenamiento?: boolean
        }
        Update: {
          dominado?: boolean
          fase?: Database["public"]["Enums"]["fase_rft"]
          forma_respuesta?: string
          grupo?: string
          posicion_destino?: string
          posicion_origen?: string
          programa_alumno_id?: string
          updated_at?: string
          via_entrenamiento?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "dominio_rft_fases_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
        ]
      }
      dominios_curriculo: {
        Row: {
          codigo: string | null
          id: string
          nivel: number
          nombre: string
          numero: number
        }
        Insert: {
          codigo?: string | null
          id?: string
          nivel: number
          nombre: string
          numero: number
        }
        Update: {
          codigo?: string | null
          id?: string
          nivel?: number
          nombre?: string
          numero?: number
        }
        Relationships: [
          {
            foreignKeyName: "dominios_curriculo_nivel_fkey"
            columns: ["nivel"]
            isOneToOne: false
            referencedRelation: "niveles_curriculo"
            referencedColumns: ["numero"]
          },
        ]
      }
      ensayos_aba_detalle: {
        Row: {
          ayuda: Database["public"]["Enums"]["tipo_ayuda"]
          bloque_id: string
          correcto: boolean
          estimulo_id: string
          id: string
          latencia_ms: number | null
          notas: string | null
          trazo: Json | null
        }
        Insert: {
          ayuda?: Database["public"]["Enums"]["tipo_ayuda"]
          bloque_id: string
          correcto: boolean
          estimulo_id: string
          id?: string
          latencia_ms?: number | null
          notas?: string | null
          trazo?: Json | null
        }
        Update: {
          ayuda?: Database["public"]["Enums"]["tipo_ayuda"]
          bloque_id?: string
          correcto?: boolean
          estimulo_id?: string
          id?: string
          latencia_ms?: number | null
          notas?: string | null
          trazo?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "ensayos_aba_detalle_bloque_id_fkey"
            columns: ["bloque_id"]
            isOneToOne: false
            referencedRelation: "bloques_ensayo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ensayos_aba_detalle_estimulo_id_fkey"
            columns: ["estimulo_id"]
            isOneToOne: false
            referencedRelation: "estimulos_alumno"
            referencedColumns: ["id"]
          },
        ]
      }
      ensayos_rft_detalle: {
        Row: {
          ayuda: Database["public"]["Enums"]["tipo_ayuda"]
          bloque_id: string
          clase_id: string | null
          correcto: boolean
          estimulo_destino_id: string | null
          estimulo_origen_id: string | null
          forma_respuesta: string | null
          generado: Json | null
          id: string
          latencia_ms: number | null
          nivel_ayuda: number | null
          notas: string | null
          pregunta: string | null
          respuesta: string | null
          tipo_ensayo: string
        }
        Insert: {
          ayuda?: Database["public"]["Enums"]["tipo_ayuda"]
          bloque_id: string
          clase_id?: string | null
          correcto: boolean
          estimulo_destino_id?: string | null
          estimulo_origen_id?: string | null
          forma_respuesta?: string | null
          generado?: Json | null
          id?: string
          latencia_ms?: number | null
          nivel_ayuda?: number | null
          notas?: string | null
          pregunta?: string | null
          respuesta?: string | null
          tipo_ensayo?: string
        }
        Update: {
          ayuda?: Database["public"]["Enums"]["tipo_ayuda"]
          bloque_id?: string
          clase_id?: string | null
          correcto?: boolean
          estimulo_destino_id?: string | null
          estimulo_origen_id?: string | null
          forma_respuesta?: string | null
          generado?: Json | null
          id?: string
          latencia_ms?: number | null
          nivel_ayuda?: number | null
          notas?: string | null
          pregunta?: string | null
          respuesta?: string | null
          tipo_ensayo?: string
        }
        Relationships: [
          {
            foreignKeyName: "ensayos_rft_detalle_bloque_id_fkey"
            columns: ["bloque_id"]
            isOneToOne: false
            referencedRelation: "bloques_ensayo_rft"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ensayos_rft_detalle_clase_id_fkey"
            columns: ["clase_id"]
            isOneToOne: false
            referencedRelation: "clases_rft"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ensayos_rft_detalle_estimulo_destino_id_fkey"
            columns: ["estimulo_destino_id"]
            isOneToOne: false
            referencedRelation: "estimulos_rft"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ensayos_rft_detalle_estimulo_origen_id_fkey"
            columns: ["estimulo_origen_id"]
            isOneToOne: false
            referencedRelation: "estimulos_rft"
            referencedColumns: ["id"]
          },
        ]
      }
      entrevistas_iniciales: {
        Row: {
          alumno_id: string
          creado_por: string | null
          created_at: string
          dominio_recomendado: string | null
          estado: string
          finalizada_at: string | null
          id: string
          lagunas: string[]
          modalidad: string
          nivel_recomendado: number | null
          nivel_salto: number | null
          notas: string | null
          pendientes: number[]
          respuestas: Json
        }
        Insert: {
          alumno_id: string
          creado_por?: string | null
          created_at?: string
          dominio_recomendado?: string | null
          estado?: string
          finalizada_at?: string | null
          id?: string
          lagunas?: string[]
          modalidad?: string
          nivel_recomendado?: number | null
          nivel_salto?: number | null
          notas?: string | null
          pendientes?: number[]
          respuestas?: Json
        }
        Update: {
          alumno_id?: string
          creado_por?: string | null
          created_at?: string
          dominio_recomendado?: string | null
          estado?: string
          finalizada_at?: string | null
          id?: string
          lagunas?: string[]
          modalidad?: string
          nivel_recomendado?: number | null
          nivel_salto?: number | null
          notas?: string | null
          pendientes?: number[]
          respuestas?: Json
        }
        Relationships: [
          {
            foreignKeyName: "entrevistas_iniciales_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entrevistas_iniciales_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      estimulos_alumno: {
        Row: {
          modelo_id: string | null
          concepto_imagen: string | null
          conjunto_id: string
          descripcion: string | null
          estimulo_base_id: string | null
          id: string
          nombre: string
          orden: number
        }
        Insert: {
          modelo_id?: string | null
          concepto_imagen?: string | null
          conjunto_id: string
          descripcion?: string | null
          estimulo_base_id?: string | null
          id?: string
          nombre: string
          orden?: number
        }
        Update: {
          modelo_id?: string | null
          concepto_imagen?: string | null
          conjunto_id?: string
          descripcion?: string | null
          estimulo_base_id?: string | null
          id?: string
          nombre?: string
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: "estimulos_alumno_conjunto_id_fkey"
            columns: ["conjunto_id"]
            isOneToOne: false
            referencedRelation: "conjuntos_estimulos_alumno"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estimulos_alumno_estimulo_base_id_fkey"
            columns: ["estimulo_base_id"]
            isOneToOne: false
            referencedRelation: "estimulos_base"
            referencedColumns: ["id"]
          },
        ]
      }
      estimulos_base: {
        Row: {
          concepto_imagen: string | null
          conjunto_id: string
          descripcion: string | null
          id: string
          nombre: string
          orden: number
        }
        Insert: {
          concepto_imagen?: string | null
          conjunto_id: string
          descripcion?: string | null
          id?: string
          nombre: string
          orden?: number
        }
        Update: {
          concepto_imagen?: string | null
          conjunto_id?: string
          descripcion?: string | null
          id?: string
          nombre?: string
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: "estimulos_base_conjunto_id_fkey"
            columns: ["conjunto_id"]
            isOneToOne: false
            referencedRelation: "conjuntos_estimulos_base"
            referencedColumns: ["id"]
          },
        ]
      }
      estimulos_rft: {
        Row: {
          clase_id: string
          concepto_imagen: string | null
          descripcion: string | null
          etiqueta: string
          id: string
          nombre: string
          orden: number
          pantalla: Json | null
          posicion: string | null
        }
        Insert: {
          clase_id: string
          concepto_imagen?: string | null
          descripcion?: string | null
          etiqueta: string
          id?: string
          nombre: string
          orden?: number
          pantalla?: Json | null
          posicion?: string | null
        }
        Update: {
          clase_id?: string
          concepto_imagen?: string | null
          descripcion?: string | null
          etiqueta?: string
          id?: string
          nombre?: string
          orden?: number
          pantalla?: Json | null
          posicion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "estimulos_rft_clase_id_fkey"
            columns: ["clase_id"]
            isOneToOne: false
            referencedRelation: "clases_rft"
            referencedColumns: ["id"]
          },
        ]
      }
      estimulos_rft_base: {
        Row: {
          clase_base_id: string
          concepto_imagen: string | null
          etiqueta: string
          id: string
          nombre: string
          orden: number | null
          pantalla: Json | null
          posicion: string | null
        }
        Insert: {
          clase_base_id: string
          concepto_imagen?: string | null
          etiqueta: string
          id?: string
          nombre: string
          orden?: number | null
          pantalla?: Json | null
          posicion?: string | null
        }
        Update: {
          clase_base_id?: string
          concepto_imagen?: string | null
          etiqueta?: string
          id?: string
          nombre?: string
          orden?: number | null
          pantalla?: Json | null
          posicion?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "estimulos_rft_base_clase_base_id_fkey"
            columns: ["clase_base_id"]
            isOneToOne: false
            referencedRelation: "clases_rft_base"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluacion_item_programas: {
        Row: {
          item_id: string
          programa_base_id: string
        }
        Insert: {
          item_id: string
          programa_base_id: string
        }
        Update: {
          item_id?: string
          programa_base_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluacion_item_programas_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "evaluacion_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluacion_item_programas_programa_base_id_fkey"
            columns: ["programa_base_id"]
            isOneToOne: false
            referencedRelation: "programas_base"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluacion_items: {
        Row: {
          activo: boolean
          codigo: string
          consigna: string
          created_at: string
          criterio_0: string | null
          criterio_1: string | null
          criterio_2: string | null
          dominio_id: string | null
          ensayos: number | null
          formatos: string[]
          guion: Json | null
          id: string
          indicador: boolean
          materiales: string | null
          nivel: number
          orden: number
          pregunta_familia: string | null
          relacional: boolean
          requiere_item_id: string | null
          requiere_puntuacion: number | null
          tipo: string
          titulo: string
        }
        Insert: {
          activo?: boolean
          codigo: string
          consigna: string
          created_at?: string
          criterio_0?: string | null
          criterio_1?: string | null
          criterio_2?: string | null
          dominio_id?: string | null
          ensayos?: number | null
          formatos?: string[]
          guion?: Json | null
          id?: string
          indicador?: boolean
          materiales?: string | null
          nivel: number
          orden: number
          pregunta_familia?: string | null
          relacional?: boolean
          requiere_item_id?: string | null
          requiere_puntuacion?: number | null
          tipo: string
          titulo: string
        }
        Update: {
          activo?: boolean
          codigo?: string
          consigna?: string
          created_at?: string
          criterio_0?: string | null
          criterio_1?: string | null
          criterio_2?: string | null
          dominio_id?: string | null
          ensayos?: number | null
          formatos?: string[]
          guion?: Json | null
          id?: string
          indicador?: boolean
          materiales?: string | null
          nivel?: number
          orden?: number
          pregunta_familia?: string | null
          relacional?: boolean
          requiere_item_id?: string | null
          requiere_puntuacion?: number | null
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluacion_items_dominio_id_fkey"
            columns: ["dominio_id"]
            isOneToOne: false
            referencedRelation: "dominios_curriculo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluacion_items_nivel_fkey"
            columns: ["nivel"]
            isOneToOne: false
            referencedRelation: "niveles_curriculo"
            referencedColumns: ["numero"]
          },
          {
            foreignKeyName: "evaluacion_items_requiere_item_id_fkey"
            columns: ["requiere_item_id"]
            isOneToOne: false
            referencedRelation: "evaluacion_items"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluacion_respuestas: {
        Row: {
          bloques_entrenamiento: number | null
          ensayos: Json
          entrenamiento_superado: boolean | null
          evaluacion_id: string
          fuente: string
          item_id: string
          no_aplicado: string | null
          notas: string | null
          puntuacion: number | null
          updated_at: string
        }
        Insert: {
          bloques_entrenamiento?: number | null
          ensayos?: Json
          entrenamiento_superado?: boolean | null
          evaluacion_id: string
          fuente?: string
          item_id: string
          no_aplicado?: string | null
          notas?: string | null
          puntuacion?: number | null
          updated_at?: string
        }
        Update: {
          bloques_entrenamiento?: number | null
          ensayos?: Json
          entrenamiento_superado?: boolean | null
          evaluacion_id?: string
          fuente?: string
          item_id?: string
          no_aplicado?: string | null
          notas?: string | null
          puntuacion?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluacion_respuestas_evaluacion_id_fkey"
            columns: ["evaluacion_id"]
            isOneToOne: false
            referencedRelation: "evaluaciones"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluacion_respuestas_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "evaluacion_items"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluaciones: {
        Row: {
          alumno_id: string
          colocacion_aplicada_at: string | null
          estado: string
          evaluador_id: string | null
          finalizada_at: string | null
          id: string
          iniciada_at: string
          modalidad: string
          nivel_inicio: number | null
          notas: string | null
          updated_at: string
        }
        Insert: {
          alumno_id: string
          colocacion_aplicada_at?: string | null
          estado?: string
          evaluador_id?: string | null
          finalizada_at?: string | null
          id?: string
          iniciada_at?: string
          modalidad?: string
          nivel_inicio?: number | null
          notas?: string | null
          updated_at?: string
        }
        Update: {
          alumno_id?: string
          colocacion_aplicada_at?: string | null
          estado?: string
          evaluador_id?: string | null
          finalizada_at?: string | null
          id?: string
          iniciada_at?: string
          modalidad?: string
          nivel_inicio?: number | null
          notas?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluaciones_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluaciones_evaluador_id_fkey"
            columns: ["evaluador_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluaciones_nivel_inicio_fkey"
            columns: ["nivel_inicio"]
            isOneToOne: false
            referencedRelation: "niveles_curriculo"
            referencedColumns: ["numero"]
          },
        ]
      }
      evaluaciones_iniciales: {
        Row: {
          alumno_id: string
          created_at: string
          evaluado_por: string | null
          id: string
          notas: string | null
          programa_base_id: string
          updated_at: string
          valoracion: string
        }
        Insert: {
          alumno_id: string
          created_at?: string
          evaluado_por?: string | null
          id?: string
          notas?: string | null
          programa_base_id: string
          updated_at?: string
          valoracion: string
        }
        Update: {
          alumno_id?: string
          created_at?: string
          evaluado_por?: string | null
          id?: string
          notas?: string | null
          programa_base_id?: string
          updated_at?: string
          valoracion?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluaciones_iniciales_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluaciones_iniciales_evaluado_por_fkey"
            columns: ["evaluado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluaciones_iniciales_programa_base_id_fkey"
            columns: ["programa_base_id"]
            isOneToOne: false
            referencedRelation: "programas_base"
            referencedColumns: ["id"]
          },
        ]
      }
      evaluaciones_preferencia: {
        Row: {
          alumno_id: string
          fecha: string
          id: string
          items: string[]
          notas: string | null
          numero_rondas: number | null
          resultado: Json
          terapeuta_id: string | null
          tipo: string
        }
        Insert: {
          alumno_id: string
          fecha?: string
          id?: string
          items: string[]
          notas?: string | null
          numero_rondas?: number | null
          resultado: Json
          terapeuta_id?: string | null
          tipo: string
        }
        Update: {
          alumno_id?: string
          fecha?: string
          id?: string
          items?: string[]
          notas?: string | null
          numero_rondas?: number | null
          resultado?: Json
          terapeuta_id?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "evaluaciones_preferencia_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evaluaciones_preferencia_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      informes: {
        Row: {
          alumno_id: string
          contenido: string
          creado_por: string
          created_at: string
          destinatario: Database["public"]["Enums"]["destinatario_informe"]
          id: string
          periodo_desde: string
          periodo_hasta: string
        }
        Insert: {
          alumno_id: string
          contenido: string
          creado_por: string
          created_at?: string
          destinatario: Database["public"]["Enums"]["destinatario_informe"]
          id?: string
          periodo_desde: string
          periodo_hasta: string
        }
        Update: {
          alumno_id?: string
          contenido?: string
          creado_por?: string
          created_at?: string
          destinatario?: Database["public"]["Enums"]["destinatario_informe"]
          id?: string
          periodo_desde?: string
          periodo_hasta?: string
        }
        Relationships: [
          {
            foreignKeyName: "informes_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "informes_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      modelos_banco: {
        Row: {
          activo: boolean
          alumno_id: string | null
          banco: string
          clinica_id: string | null
          creado_por: string | null
          created_at: string
          fase: string
          id: string
          nombre: string
          orden: number
        }
        Insert: {
          activo?: boolean
          alumno_id?: string | null
          banco: string
          clinica_id?: string | null
          creado_por?: string | null
          created_at?: string
          fase: string
          id?: string
          nombre: string
          orden?: number
        }
        Update: {
          activo?: boolean
          alumno_id?: string | null
          banco?: string
          clinica_id?: string | null
          creado_por?: string | null
          created_at?: string
          fase?: string
          id?: string
          nombre?: string
          orden?: number
        }
        Relationships: [
          {
            foreignKeyName: "modelos_banco_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modelos_banco_clinica_id_fkey"
            columns: ["clinica_id"]
            isOneToOne: false
            referencedRelation: "clinicas"
            referencedColumns: ["id"]
          },
        ]
      }
      naming_banco_centro: {
        Row: {
          clinica_id: string
          concepto_imagen: string
          created_at: string
          created_by: string | null
          id: string
          nombre: string
          programa_base_id: string
        }
        ComputedFields: never
        Insert: {
          clinica_id: string
          concepto_imagen: string
          created_at?: string
          created_by?: string | null
          id?: string
          nombre: string
          programa_base_id: string
        }
        Update: {
          clinica_id?: string
          concepto_imagen?: string
          created_at?: string
          created_by?: string | null
          id?: string
          nombre?: string
          programa_base_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "naming_banco_centro_clinica_id_fkey"
            columns: ["clinica_id"]
            isOneToOne: false
            referencedRelation: "clinicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "naming_banco_centro_programa_base_id_fkey"
            columns: ["programa_base_id"]
            isOneToOne: false
            referencedRelation: "programas_base"
            referencedColumns: ["id"]
          },
        ]
      }
      naming_ocultos_centro: {
        Row: {
          clase_base_id: string
          clinica_id: string
          created_at: string
        }
        ComputedFields: never
        Insert: {
          clase_base_id: string
          clinica_id: string
          created_at?: string
        }
        Update: {
          clase_base_id?: string
          clinica_id?: string
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "naming_ocultos_centro_clase_base_id_fkey"
            columns: ["clase_base_id"]
            isOneToOne: false
            referencedRelation: "clases_rft_base"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "naming_ocultos_centro_clinica_id_fkey"
            columns: ["clinica_id"]
            isOneToOne: false
            referencedRelation: "clinicas"
            referencedColumns: ["id"]
          },
        ]
      }
      niveles_curriculo: {
        Row: {
          nombre: string
          numero: number
          letra: string | null
          subtitulo: string | null
        }
        Insert: {
          nombre: string
          numero: number
          letra?: string | null
          subtitulo?: string | null
        }
        Update: {
          nombre?: string
          numero?: number
          letra?: string | null
          subtitulo?: string | null
        }
        Relationships: []
      }
      observaciones_familia: {
        Row: {
          bloque_id: string | null
          consiguio: boolean | null
          created_at: string
          estado: string
          fecha_evento: string
          id: string
          perfil_id: string
          programa_alumno_id: string
          respuesta_terapeuta: string | null
          revisado_en: string | null
          revisado_por: string | null
          texto: string
        }
        Insert: {
          bloque_id?: string | null
          consiguio?: boolean | null
          created_at?: string
          estado?: string
          fecha_evento?: string
          id?: string
          perfil_id: string
          programa_alumno_id: string
          respuesta_terapeuta?: string | null
          revisado_en?: string | null
          revisado_por?: string | null
          texto: string
        }
        Update: {
          bloque_id?: string | null
          consiguio?: boolean | null
          created_at?: string
          estado?: string
          fecha_evento?: string
          id?: string
          perfil_id?: string
          programa_alumno_id?: string
          respuesta_terapeuta?: string | null
          revisado_en?: string | null
          revisado_por?: string | null
          texto?: string
        }
        Relationships: [
          {
            foreignKeyName: "observaciones_familia_bloque_id_fkey"
            columns: ["bloque_id"]
            isOneToOne: false
            referencedRelation: "bloques_ensayo"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observaciones_familia_perfil_id_fkey"
            columns: ["perfil_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observaciones_familia_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "observaciones_familia_revisado_por_fkey"
            columns: ["revisado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      pasos_tarea_alumno: {
        Row: {
          created_at: string
          descripcion: string | null
          estado: Database["public"]["Enums"]["estado_programa_alumno"]
          id: string
          nombre: string
          orden: number
          paso_base_id: string | null
          programa_alumno_id: string
        }
        Insert: {
          created_at?: string
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["estado_programa_alumno"]
          id?: string
          nombre: string
          orden?: number
          paso_base_id?: string | null
          programa_alumno_id: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          estado?: Database["public"]["Enums"]["estado_programa_alumno"]
          id?: string
          nombre?: string
          orden?: number
          paso_base_id?: string | null
          programa_alumno_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pasos_tarea_alumno_paso_base_id_fkey"
            columns: ["paso_base_id"]
            isOneToOne: false
            referencedRelation: "pasos_tarea_base"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pasos_tarea_alumno_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
        ]
      }
      pasos_tarea_base: {
        Row: {
          created_at: string
          descripcion: string | null
          id: string
          nombre: string
          orden: number
          programa_base_id: string
        }
        Insert: {
          created_at?: string
          descripcion?: string | null
          id?: string
          nombre: string
          orden?: number
          programa_base_id: string
        }
        Update: {
          created_at?: string
          descripcion?: string | null
          id?: string
          nombre?: string
          orden?: number
          programa_base_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pasos_tarea_base_programa_base_id_fkey"
            columns: ["programa_base_id"]
            isOneToOne: false
            referencedRelation: "programas_base"
            referencedColumns: ["id"]
          },
        ]
      }
      perfiles: {
        Row: {
          activo: boolean
          clinica_id: string | null
          created_at: string
          email: string
          es_supervisor: boolean
          id: string
          nombre: string
          revisa_idioma: string | null
          rol: Database["public"]["Enums"]["rol_usuario"]
          tambien_terapeuta: boolean
        }
        Insert: {
          activo?: boolean
          clinica_id?: string | null
          created_at?: string
          email: string
          es_supervisor?: boolean
          id: string
          nombre: string
          revisa_idioma?: string | null
          rol: Database["public"]["Enums"]["rol_usuario"]
          tambien_terapeuta?: boolean
        }
        Update: {
          activo?: boolean
          clinica_id?: string | null
          created_at?: string
          email?: string
          es_supervisor?: boolean
          id?: string
          nombre?: string
          revisa_idioma?: string | null
          rol?: Database["public"]["Enums"]["rol_usuario"]
          tambien_terapeuta?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "perfiles_clinica_id_fkey"
            columns: ["clinica_id"]
            isOneToOne: false
            referencedRelation: "clinicas"
            referencedColumns: ["id"]
          },
        ]
      }
      preferencias_alumno: {
        Row: {
          alumno_id: string
          creado_por: string | null
          created_at: string
          fecha: string
          id: string
          nombre: string
          tipo: string
        }
        Insert: {
          alumno_id: string
          creado_por?: string | null
          created_at?: string
          fecha?: string
          id?: string
          nombre: string
          tipo: string
        }
        Update: {
          alumno_id?: string
          creado_por?: string | null
          created_at?: string
          fecha?: string
          id?: string
          nombre?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "preferencias_alumno_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "preferencias_alumno_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      programas_alumno: {
        Row: {
          modelos_preferentes: string[] | null
          fases_superadas: string[] | null
          tipo_letra: string | null
          modelos_descartados: string[]
          actividad_tablet: Json | null
          alternar_ejemplares: boolean
          alumno_id: string
          area: string | null
          ayudas_posibles: string | null
          bloques_para_dominio: number
          consignas: Json | null
          created_at: string
          cruzar_formas: boolean
          direccion_cadena: string | null
          direccion_objetivo: string | null
          emparejamiento_respondiente: boolean
          ensayos_por_bloque: number
          estado: Database["public"]["Enums"]["estado_programa_alumno"]
          excepcion_por: string | null
          excepcion_secuencia: string | null
          fecha_dominio: string | null
          fecha_inicio: string
          formato_recogida: string
          id: string
          instrucciones_terapeuta: string | null
          materiales: string | null
          nivel_rft: string | null
          deicticos_personas: Json
          lenguaje_opciones: boolean
          naming_ampliacion: Json | null
          naming_conocidos: string[]
          naming_demoras: number[]
          nombre: string
          objetivo: string | null
          opciones_clase: boolean
          opciones_respuesta: string[] | null
          orden: number | null
          plantilla_sincronizada_at: string
          porcentaje_dominio: number
          programa_base_id: string | null
          respuesta_por_fase: Json
          secuencia_rft: Json | null
          solo_texto: boolean
          sin_error: Json | null
          terapeuta_id: string
          texto_tablet: boolean
          tipo: Database["public"]["Enums"]["tipo_programa"]
          tipo_respuesta: string
          visible_familia: boolean
        }
        Insert: {
          modelos_preferentes?: string[] | null
          fases_superadas?: string[] | null
          tipo_letra?: string | null
          modelos_descartados?: string[]
          actividad_tablet?: Json | null
          alternar_ejemplares?: boolean
          alumno_id: string
          area?: string | null
          ayudas_posibles?: string | null
          bloques_para_dominio?: number
          consignas?: Json | null
          created_at?: string
          cruzar_formas?: boolean
          direccion_cadena?: string | null
          direccion_objetivo?: string | null
          emparejamiento_respondiente?: boolean
          ensayos_por_bloque?: number
          estado?: Database["public"]["Enums"]["estado_programa_alumno"]
          excepcion_por?: string | null
          excepcion_secuencia?: string | null
          fecha_dominio?: string | null
          fecha_inicio?: string
          formato_recogida?: string
          id?: string
          instrucciones_terapeuta?: string | null
          materiales?: string | null
          nivel_rft?: string | null
          deicticos_personas?: Json
          lenguaje_opciones?: boolean
          naming_ampliacion?: Json | null
          naming_conocidos?: string[]
          naming_demoras?: number[]
          nombre: string
          objetivo?: string | null
          opciones_clase?: boolean
          opciones_respuesta?: string[] | null
          orden?: number | null
          plantilla_sincronizada_at?: string
          porcentaje_dominio?: number
          programa_base_id?: string | null
          respuesta_por_fase?: Json
          secuencia_rft?: Json | null
          solo_texto?: boolean
          sin_error?: Json | null
          terapeuta_id: string
          texto_tablet?: boolean
          tipo: Database["public"]["Enums"]["tipo_programa"]
          tipo_respuesta?: string
          visible_familia?: boolean
        }
        Update: {
          modelos_preferentes?: string[] | null
          fases_superadas?: string[] | null
          tipo_letra?: string | null
          modelos_descartados?: string[]
          actividad_tablet?: Json | null
          alternar_ejemplares?: boolean
          alumno_id?: string
          area?: string | null
          ayudas_posibles?: string | null
          bloques_para_dominio?: number
          consignas?: Json | null
          created_at?: string
          cruzar_formas?: boolean
          direccion_cadena?: string | null
          direccion_objetivo?: string | null
          emparejamiento_respondiente?: boolean
          ensayos_por_bloque?: number
          estado?: Database["public"]["Enums"]["estado_programa_alumno"]
          excepcion_por?: string | null
          excepcion_secuencia?: string | null
          fecha_dominio?: string | null
          fecha_inicio?: string
          formato_recogida?: string
          id?: string
          instrucciones_terapeuta?: string | null
          materiales?: string | null
          nivel_rft?: string | null
          deicticos_personas?: Json
          lenguaje_opciones?: boolean
          naming_ampliacion?: Json | null
          naming_conocidos?: string[]
          naming_demoras?: number[]
          nombre?: string
          objetivo?: string | null
          opciones_clase?: boolean
          opciones_respuesta?: string[] | null
          orden?: number | null
          plantilla_sincronizada_at?: string
          porcentaje_dominio?: number
          programa_base_id?: string | null
          respuesta_por_fase?: Json
          secuencia_rft?: Json | null
          solo_texto?: boolean
          sin_error?: Json | null
          terapeuta_id?: string
          texto_tablet?: boolean
          tipo?: Database["public"]["Enums"]["tipo_programa"]
          tipo_respuesta?: string
          visible_familia?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "programas_alumno_alumno_id_fkey"
            columns: ["alumno_id"]
            isOneToOne: false
            referencedRelation: "alumnos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programas_alumno_excepcion_por_fkey"
            columns: ["excepcion_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programas_alumno_programa_base_id_fkey"
            columns: ["programa_base_id"]
            isOneToOne: false
            referencedRelation: "programas_base"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programas_alumno_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      programas_base: {
        Row: {
          actividad_tablet: Json | null
          activo: boolean
          alternar_ejemplares: boolean
          alumno_id: string | null
          area: string
          ayudas_posibles: string | null
          bloques_para_dominio: number
          clinica_id: string | null
          consignas: Json | null
          contenido_actualizado_at: string
          creado_por: string
          created_at: string
          criterio_dominio: string | null
          cruzar_formas: boolean
          direccion_cadena: string | null
          direccion_objetivo: string | null
          dominio_id: string | null
          emparejamiento_respondiente: boolean
          ensayos_por_bloque: number
          formato_recogida: string
          id: string
          instrucciones_terapeuta: string | null
          materiales: string | null
          nivel_rft: string | null
          nombre: string
          objetivo: string | null
          opciones_clase: boolean
          opciones_respuesta: string[] | null
          orden: number | null
          porcentaje_dominio: number
          requiere_adaptacion: boolean
          respuesta_por_fase: Json
          secuencia_rft: Json | null
          solo_texto: boolean
          tipo: Database["public"]["Enums"]["tipo_programa"]
          tipo_relacion: Database["public"]["Enums"]["tipo_relacion_rft"] | null
          tipo_respuesta: string
          video_url: string | null
          visibilidad: Database["public"]["Enums"]["visibilidad_programa"]
        }
        Insert: {
          actividad_tablet?: Json | null
          activo?: boolean
          alternar_ejemplares?: boolean
          alumno_id?: string | null
          area: string
          ayudas_posibles?: string | null
          bloques_para_dominio?: number
          clinica_id?: string | null
          consignas?: Json | null
          contenido_actualizado_at?: string
          creado_por: string
          created_at?: string
          criterio_dominio?: string | null
          cruzar_formas?: boolean
          direccion_cadena?: string | null
          direccion_objetivo?: string | null
          dominio_id?: string | null
          emparejamiento_respondiente?: boolean
          ensayos_por_bloque?: number
          formato_recogida?: string
          id?: string
          instrucciones_terapeuta?: string | null
          materiales?: string | null
          nivel_rft?: string | null
          nombre: string
          objetivo?: string | null
          opciones_clase?: boolean
          opciones_respuesta?: string[] | null
          orden?: number | null
          porcentaje_dominio?: number
          requiere_adaptacion?: boolean
          respuesta_por_fase?: Json
          secuencia_rft?: Json | null
          solo_texto?: boolean
          tipo: Database["public"]["Enums"]["tipo_programa"]
          tipo_relacion?:
            | Database["public"]["Enums"]["tipo_relacion_rft"]
            | null
          tipo_respuesta?: string
          video_url?: string | null
          visibilidad?: Database["public"]["Enums"]["visibilidad_programa"]
        }
        Update: {
          actividad_tablet?: Json | null
          activo?: boolean
          alternar_ejemplares?: boolean
          alumno_id?: string | null
          area?: string
          ayudas_posibles?: string | null
          bloques_para_dominio?: number
          clinica_id?: string | null
          consignas?: Json | null
          contenido_actualizado_at?: string
          creado_por?: string
          created_at?: string
          criterio_dominio?: string | null
          cruzar_formas?: boolean
          direccion_cadena?: string | null
          direccion_objetivo?: string | null
          dominio_id?: string | null
          emparejamiento_respondiente?: boolean
          ensayos_por_bloque?: number
          formato_recogida?: string
          id?: string
          instrucciones_terapeuta?: string | null
          materiales?: string | null
          nivel_rft?: string | null
          nombre?: string
          objetivo?: string | null
          opciones_clase?: boolean
          opciones_respuesta?: string[] | null
          orden?: number | null
          porcentaje_dominio?: number
          requiere_adaptacion?: boolean
          respuesta_por_fase?: Json
          secuencia_rft?: Json | null
          solo_texto?: boolean
          tipo?: Database["public"]["Enums"]["tipo_programa"]
          tipo_relacion?:
            | Database["public"]["Enums"]["tipo_relacion_rft"]
            | null
          tipo_respuesta?: string
          video_url?: string | null
          visibilidad?: Database["public"]["Enums"]["visibilidad_programa"]
        }
        Relationships: [
          {
            foreignKeyName: "programas_base_clinica_id_fkey"
            columns: ["clinica_id"]
            isOneToOne: false
            referencedRelation: "clinicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programas_base_creado_por_fkey"
            columns: ["creado_por"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "programas_base_dominio_id_fkey"
            columns: ["dominio_id"]
            isOneToOne: false
            referencedRelation: "dominios_curriculo"
            referencedColumns: ["id"]
          },
        ]
      }
      registros_abc: {
        Row: {
          antecedente: string
          conducta: string
          consecuencia: string
          fecha_hora: string
          id: string
          notas: string | null
          programa_alumno_id: string
          terapeuta_id: string | null
        }
        Insert: {
          antecedente: string
          conducta: string
          consecuencia: string
          fecha_hora?: string
          id?: string
          notas?: string | null
          programa_alumno_id: string
          terapeuta_id?: string | null
        }
        Update: {
          antecedente?: string
          conducta?: string
          consecuencia?: string
          fecha_hora?: string
          id?: string
          notas?: string | null
          programa_alumno_id?: string
          terapeuta_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "registros_abc_programa_alumno_id_fkey"
            columns: ["programa_alumno_id"]
            isOneToOne: false
            referencedRelation: "programas_alumno"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registros_abc_terapeuta_id_fkey"
            columns: ["terapeuta_id"]
            isOneToOne: false
            referencedRelation: "perfiles"
            referencedColumns: ["id"]
          },
        ]
      }
      relaciones_entrenadas_rft: {
        Row: {
          clase_id: string
          created_at: string
          estimulo_destino_id: string
          estimulo_origen_id: string
          id: string
        }
        Insert: {
          clase_id: string
          created_at?: string
          estimulo_destino_id: string
          estimulo_origen_id: string
          id?: string
        }
        Update: {
          clase_id?: string
          created_at?: string
          estimulo_destino_id?: string
          estimulo_origen_id?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "relaciones_entrenadas_rft_clase_id_fkey"
            columns: ["clase_id"]
            isOneToOne: false
            referencedRelation: "clases_rft"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "relaciones_entrenadas_rft_estimulo_destino_id_fkey"
            columns: ["estimulo_destino_id"]
            isOneToOne: false
            referencedRelation: "estimulos_rft"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "relaciones_entrenadas_rft_estimulo_origen_id_fkey"
            columns: ["estimulo_origen_id"]
            isOneToOne: false
            referencedRelation: "estimulos_rft"
            referencedColumns: ["id"]
          },
        ]
      }
      requisitos_programa: {
        Row: {
          created_at: string
          programa_base_id: string
          requisito_id: string
        }
        Insert: {
          created_at?: string
          programa_base_id: string
          requisito_id: string
        }
        Update: {
          created_at?: string
          programa_base_id?: string
          requisito_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "requisitos_programa_programa_base_id_fkey"
            columns: ["programa_base_id"]
            isOneToOne: false
            referencedRelation: "programas_base"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "requisitos_programa_requisito_id_fkey"
            columns: ["requisito_id"]
            isOneToOne: false
            referencedRelation: "programas_base"
            referencedColumns: ["id"]
          },
        ]
      }
      resultados_paso_bloque: {
        Row: {
          bloque_id: string
          id: string
          independiente: boolean
          paso_id: string
        }
        Insert: {
          bloque_id: string
          id?: string
          independiente: boolean
          paso_id: string
        }
        Update: {
          bloque_id?: string
          id?: string
          independiente?: boolean
          paso_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "resultados_paso_bloque_bloque_id_fkey"
            columns: ["bloque_id"]
            isOneToOne: false
            referencedRelation: "bloques_analisis_tareas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "resultados_paso_bloque_paso_id_fkey"
            columns: ["paso_id"]
            isOneToOne: false
            referencedRelation: "pasos_tarea_alumno"
            referencedColumns: ["id"]
          },
        ]
      }
      revision_programas: {
        Row: {
          idioma: string
          programa_base_id: string
          revisado: boolean
          revisado_por: string | null
          updated_at: string
        }
        Insert: {
          idioma: string
          programa_base_id: string
          revisado?: boolean
          revisado_por?: string | null
          updated_at?: string
        }
        Update: {
          idioma?: string
          programa_base_id?: string
          revisado?: boolean
          revisado_por?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      stripe_eventos: {
        Row: {
          clinica_id: string | null
          created_at: string
          id: string
          payload: Json
          procesado: boolean
          stripe_event_id: string
          tipo: string
        }
        Insert: {
          clinica_id?: string | null
          created_at?: string
          id?: string
          payload: Json
          procesado?: boolean
          stripe_event_id: string
          tipo: string
        }
        Update: {
          clinica_id?: string | null
          created_at?: string
          id?: string
          payload?: Json
          procesado?: boolean
          stripe_event_id?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "stripe_eventos_clinica_id_fkey"
            columns: ["clinica_id"]
            isOneToOne: false
            referencedRelation: "clinicas"
            referencedColumns: ["id"]
          },
        ]
      }
      traducciones: {
        Row: {
          campo: string
          fila_id: string
          idioma: string
          original: string | null
          revisado: boolean
          revisado_por: string | null
          tabla: string
          texto: string
          updated_at: string
        }
        Insert: {
          campo: string
          fila_id: string
          idioma: string
          original?: string | null
          revisado?: boolean
          revisado_por?: string | null
          tabla: string
          texto: string
          updated_at?: string
        }
        Update: {
          campo?: string
          fila_id?: string
          idioma?: string
          original?: string | null
          revisado?: boolean
          revisado_por?: string | null
          tabla?: string
          texto?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      auth_revisa_idioma: { Args: never; Returns: string }
      actualizar_dominio_clase_rft:
        | {
            Args: {
              p_clase_id: string
              p_fase: Database["public"]["Enums"]["fase_rft"]
            }
            Returns: undefined
          }
        | {
            Args: {
              p_clase_id: string
              p_fase: Database["public"]["Enums"]["fase_rft"]
              p_posicion_destino: string
              p_posicion_origen: string
            }
            Returns: undefined
          }
      actualizar_dominio_grupo_rft: {
        Args: {
          p_fase: Database["public"]["Enums"]["fase_rft"]
          p_forma?: string
          p_grupo: string
          p_posicion_destino: string
          p_posicion_origen: string
          p_programa_alumno_id: string
        }
        Returns: undefined
      }
      alumno_es_de_mi_clinica: {
        Args: { p_alumno_id: string }
        Returns: boolean
      }
      auth_clinica_id: { Args: never; Returns: string }
      auth_puede_disenar: { Args: never; Returns: boolean }
      auth_rol: {
        Args: never
        Returns: Database["public"]["Enums"]["rol_usuario"]
      }
      colocar_programa_curriculo: {
        Args: { p_dominio_id: string; p_id: string; p_posicion: number }
        Returns: undefined
      }
      eliminar_alumno_sin_datos: {
        Args: { p_alumno_id: string }
        Returns: undefined
      }
      eliminar_perfil_sin_actividad: {
        Args: { p_perfil_id: string }
        Returns: undefined
      }
      familia_alumnos: { Args: never; Returns: string[] }
      familia_clinicas: { Args: never; Returns: string[] }
      fijar_diseno_pei: { Args: { p_valor: string }; Returns: undefined }
      marcar_contenido_programa_base: {
        Args: { p_programa_base_id: string }
        Returns: undefined
      }
      programas_dominados_valoracion: {
        Args: { p_alumno_id: string }
        Returns: string[]
      }
      puede_acceder_alumno: { Args: { p_alumno_id: string }; Returns: boolean }
      puede_editar_programa_base: {
        Args: { p_programa_base_id: string }
        Returns: boolean
      }
    }
    Enums: {
      destinatario_informe: "familia" | "formal"
      estado_programa_alumno:
        | "adquisicion"
        | "mantenimiento"
        | "dominado"
        | "pausado"
        | "linea_base"
      estado_suscripcion: "activa" | "impagada" | "cancelada" | "prueba"
      fase_rft:
        | "directo"
        | "entrenamiento"
        | "test_mutuo"
        | "test_combinatorio"
        | "transformacion_funciones"
        | "generalizacion"
        | "mantenimiento"
        | "linea_base"
      naturaleza_relacion:
        | "entrenada"
        | "derivada_mutua"
        | "derivada_combinatoria"
      rol_usuario: "superadmin" | "clinica_admin" | "terapeuta" | "familia"
      tipo_ayuda:
        | "independiente"
        | "verbal"
        | "gestual"
        | "modelado"
        | "fisica_parcial"
        | "fisica_total"
        | "textual"
        | "verbal_parcial"
        | "visual"
      tipo_programa: "aba_clasico" | "rft" | "conducta"
      tipo_relacion_rft:
        | "coordinacion"
        | "distincion"
        | "oposicion"
        | "comparacion"
        | "jerarquia"
        | "espacial"
        | "temporal"
        | "condicional"
        | "causal"
        | "deictica"
      visibilidad_programa: "privado" | "clinica"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      destinatario_informe: ["familia", "formal"],
      estado_programa_alumno: [
        "adquisicion",
        "mantenimiento",
        "dominado",
        "pausado",
        "linea_base",
      ],
      estado_suscripcion: ["activa", "impagada", "cancelada", "prueba"],
      fase_rft: [
        "directo",
        "entrenamiento",
        "test_mutuo",
        "test_combinatorio",
        "transformacion_funciones",
        "generalizacion",
        "mantenimiento",
        "linea_base",
      ],
      naturaleza_relacion: [
        "entrenada",
        "derivada_mutua",
        "derivada_combinatoria",
      ],
      rol_usuario: ["superadmin", "clinica_admin", "terapeuta", "familia"],
      tipo_ayuda: [
        "independiente",
        "verbal",
        "gestual",
        "modelado",
        "fisica_parcial",
        "fisica_total",
        "textual",
        "verbal_parcial",
        "visual",
      ],
      tipo_programa: ["aba_clasico", "rft", "conducta"],
      tipo_relacion_rft: [
        "coordinacion",
        "distincion",
        "oposicion",
        "comparacion",
        "jerarquia",
        "espacial",
        "temporal",
        "condicional",
        "causal",
        "deictica",
      ],
      visibilidad_programa: ["privado", "clinica"],
    },
  },
} as const
