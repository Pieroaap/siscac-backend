import { z } from 'zod';

// Esquema para obtener el progreso curricular
export const ProgresoCurricularParamsSchema = z.object({
  id: z.string().uuid(),
});

export const ProgresoCurricularResponseSchema = z.object({
  estudianteId: z.string(),
  cursosAprobados: z.number(),
  cursosPendientes: z.number(),
  promedioGeneral: z.number(),
});
