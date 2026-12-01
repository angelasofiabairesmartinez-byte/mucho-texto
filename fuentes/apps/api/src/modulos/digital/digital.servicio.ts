
import type {
  GuardarProgresoLectura,
  ProgresoLectura,
  RegistrarAudiolibro,
  AudiolibroRegistrado,
  RecursoDigitalRetirado,
} from '@muchotexto/shared';

// ============================================================
// MOCK: guardar progreso de lectura
// Pendiente de conectar con dbo.sp_guardar_progreso_lectura.
// ============================================================

export async function guardarProgresoLectura(
  clienteId: number,
  recursoDigitalId: number,
  datos: GuardarProgresoLectura
): Promise<ProgresoLectura> {
  void clienteId;
  void recursoDigitalId;

  return {
    progreso_id: 999,
    posicion_actual: datos.posicion,
    porcentaje: 0,
    capitulo_numero: null,
    capitulo_titulo: null,
  };
}

// ============================================================
// MOCK: registrar audiolibro
// Pendiente de conectar con dbo.sp_registrar_audiolibro.
// ============================================================

export async function registrarAudiolibro(
  libroId: number,
  datos: RegistrarAudiolibro
): Promise<AudiolibroRegistrado> {
  return {
    recurso_digital_id: 999,
    libro_id: libroId,
    duracion_segundos: datos.duracion_segundos,
    capitulos: datos.capitulos?.length ?? 0,
  };
}

// ============================================================
// MOCK: retirar recurso digital
// Pendiente de conectar con dbo.sp_retirar_recurso_digital.
// ============================================================

export async function retirarRecursoDigital(
  recursoDigitalId: number
): Promise<RecursoDigitalRetirado> {
  return {
    recurso_digital_id: recursoDigitalId,
    libro_id: 1,
    tipo: 'T',
    lectores_afectados: 0,
  };
}
