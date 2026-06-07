export class CiclosService {
  /**
   * Valida si un estudiante cumple los requisitos para ser promovido de ciclo.
   * Mudado desde validateStudentPromotion del frontend.
   */
  async validarPromocion(estudianteId: string, cicloOrigenId: string) {
    // Reglas de negocio:
    // 1. No puede tener cursos "en proceso" en el ciclo origen
    // 2. Máximo 1 curso "desaprobado" o "retirado"
    
    // TODO: Query real a BD para obtener historial de notas del estudiante en ese ciclo
    const tieneCursosEnProceso = false;
    const cursosDesaprobados = 0;

    let puedePromover = true;
    const motivos: string[] = [];

    if (tieneCursosEnProceso) {
      puedePromover = false;
      motivos.push("El estudiante aún tiene cursos 'en proceso' en el ciclo actual.");
    }

    if (cursosDesaprobados > 1) {
      puedePromover = false;
      motivos.push("El estudiante tiene más de un curso desaprobado.");
    }

    return { puedePromover, motivos };
  }

  async promoverEstudiante(estudianteId: string, cicloDestinoId: string) {
    // TODO: Insertar matrícula en el ciclo destino de manera atómica
    return { success: true, mensaje: "Estudiante promovido exitosamente" };
  }
}
