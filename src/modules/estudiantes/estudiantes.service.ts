export class EstudiantesService {
  /**
   * Obtiene el resumen del dashboard del estudiante.
   * Mudado desde el frontend (getStudentDashboardData).
   */
  async getDashboardData(estudianteId: string) {
    // TODO: Implementar agregación con Drizzle
    // 1. Obtener notas promedio
    // 2. Obtener porcentaje de asistencia
    // 3. Obtener conteo de cursos matriculados
    return {
      estudianteId,
      promedioGeneral: 15.2,
      asistenciaPorcentaje: 85,
      cursosActivos: 4,
    };
  }

  /**
   * Calcula el progreso en la malla curricular.
   * Lógica compleja de validación de requisitos y cursos aprobados.
   */
  async getProgresoCurricular(estudianteId: string) {
    // TODO: Implementar cruce por código de curso y notas aprobadas
    return {
      estudianteId,
      cursosAprobados: 12,
      cursosPendientes: 8,
      promedioGeneral: 14.8,
    };
  }
}
