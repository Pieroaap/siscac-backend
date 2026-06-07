import { z } from 'zod';

export const EvaluacionInputSchema = z.object({
  id: z.string().optional(),
  nombre_campo: z.string(),
  peso: z.number().min(0).max(100),
  nota: z.number().min(0).max(20),
  es_parcial: z.boolean(),
  orden: z.number()
});

export const GuardarNotasInputSchema = z.object({
  estudianteId: z.string().uuid(),
  cursoId: z.string().uuid(),
  año: z.number(),
  ciclo: z.string(),
  asistenciaPorcentaje: z.number().min(0).max(100),
  evaluaciones: z.array(EvaluacionInputSchema),
  esPonderado: z.boolean()
});

export type GuardarNotasInput = z.infer<typeof GuardarNotasInputSchema>;
