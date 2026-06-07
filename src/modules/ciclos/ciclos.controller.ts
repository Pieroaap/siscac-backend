import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { CiclosService } from './ciclos.service';
import { PromoverEstudianteSchema, ValidacionPromocionResponse } from './ciclos.schemas';
import { autorizar } from '../../middlewares/autorizacion';

export default async function ciclosController(fastify: FastifyInstance) {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  const ciclosService = new CiclosService();

  app.post('/validar-promocion', {
    preHandler: [autorizar('students:promote')],
    schema: {
      tags: ['Ciclos Académicos'],
      summary: 'Validar si un estudiante puede ser promovido',
      body: PromoverEstudianteSchema,
      response: { 200: ValidacionPromocionResponse }
    }
  }, async (request, reply) => {
    const { estudianteId, cicloOrigenId } = request.body;
    const resultado = await ciclosService.validarPromocion(estudianteId, cicloOrigenId);
    return reply.send(resultado);
  });
}
