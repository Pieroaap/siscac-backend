import { z } from 'zod';

export const AsignarRolInputSchema = z.object({
  rolId: z.string().uuid()
});

export type AsignarRolInput = z.infer<typeof AsignarRolInputSchema>;

export const AsignarPermisosInputSchema = z.object({
  permisosIds: z.array(z.string().uuid())
});

export type AsignarPermisosInput = z.infer<typeof AsignarPermisosInputSchema>;
