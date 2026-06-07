import { z } from 'zod';

export const PromoverEstudianteSchema = z.object({
  estudianteId: z.string().uuid(),
  cicloOrigenId: z.string().uuid(),
  cicloDestinoId: z.string().uuid(),
});

export const ValidacionPromocionResponse = z.object({
  puedePromover: z.boolean(),
  motivos: z.array(z.string()).optional(),
});
