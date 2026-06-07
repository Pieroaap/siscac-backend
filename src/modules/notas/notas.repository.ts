import { db } from '../../config/database';
import { historialNotas, evaluacionesDetalle } from '../../database/schema';
import { eq, and } from 'drizzle-orm';

export class NotasRepository {
  /**
   * Guarda las notas y sus evaluaciones en una transacción atómica (ACID).
   * Reemplaza el Promise.all() vulnerable del frontend.
   */
  async guardarNotasConDetalle(
    profesorId: string, 
    estudianteId: string, 
    cursoId: string, 
    notaFinal: number, 
    condicion: string, 
    año: number, 
    ciclo: string,
    evaluaciones: any[]
  ) {
    return await db.transaction(async (tx) => {
      // 1. Buscar si ya existe un registro en historial_notas
      const registrosExistentes = await tx
        .select()
        .from(historialNotas)
        .where(
          and(
            eq(historialNotas.id_estudiante, estudianteId),
            eq(historialNotas.id_curso, cursoId),
            eq(historialNotas.año, año),
            eq(historialNotas.ciclo, ciclo)
          )
        );

      let historialId: string;

      if (registrosExistentes.length > 0) {
        // ACTUALIZAR (Update)
        historialId = registrosExistentes[0].id;
        await tx
          .update(historialNotas)
          .set({ nota: notaFinal.toString(), condicion })
          .where(eq(historialNotas.id, historialId));
          
        // Eliminar evaluaciones anteriores para reemplazarlas
        await tx
          .delete(evaluacionesDetalle)
          .where(eq(evaluacionesDetalle.historial_nota_id, historialId));
      } else {
        // INSERTAR (Insert)
        const [nuevoRegistro] = await tx
          .insert(historialNotas)
          .values({
            id_estudiante: estudianteId,
            id_curso: cursoId,
            profesor_id: profesorId,
            nota: notaFinal.toString(),
            condicion,
            año,
            ciclo,
          })
          .returning({ id: historialNotas.id });
        historialId = nuevoRegistro.id;
      }

      // 2. Insertar las nuevas evaluaciones en lote (Bulk Insert)
      if (evaluaciones.length > 0) {
        const valoresEvaluaciones = evaluaciones.map((ev) => ({
          historial_nota_id: historialId,
          nombre_campo: ev.nombre_campo,
          peso: ev.peso.toString(),
          nota: ev.nota.toString(),
          es_parcial: ev.es_parcial,
          orden: ev.orden
        }));

        await tx.insert(evaluacionesDetalle).values(valoresEvaluaciones);
      }

      return historialId;
    });
  }
}
