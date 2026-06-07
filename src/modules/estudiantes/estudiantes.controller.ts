import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { EstudiantesService } from './estudiantes.service';
import { ProgresoCurricularParamsSchema, ProgresoCurricularResponseSchema } from './estudiantes.schemas';
import { autorizar } from '../../middlewares/autorizacion';

export default async function estudiantesController(fastify: FastifyInstance) {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  const estudiantesService = new EstudiantesService();

  app.get('/:id/dashboard', {
    preHandler: [autorizar('students:read')],
    schema: {
      tags: ['Estudiantes'],
      summary: 'Obtener datos agregados para el dashboard del estudiante',
      params: z.object({ id: z.string().uuid() }),
    }
  }, async (request, reply) => {
    const data = await estudiantesService.getDashboardData(request.params.id);
    return reply.send(data);
  });

  app.get('/:id/progreso', {
    preHandler: [autorizar('students:read')],
    schema: {
      tags: ['Estudiantes'],
      summary: 'Obtener el progreso en la malla curricular',
      params: ProgresoCurricularParamsSchema,
      response: { 200: ProgresoCurricularResponseSchema }
    }
  }, async (request, reply) => {
    const data = await estudiantesService.getProgresoCurricular(request.params.id);
    return reply.send(data);
  });
}

// Necesitamos importar z de zod ya que se usó en el schema del get params
import { z } from 'zod';
