import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { NotasService } from './notas.service';
import { GuardarNotasInputSchema } from './notas.schemas';
import { autorizar } from '../../middlewares/autorizacion';

export default async function notasController(fastify: FastifyInstance) {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  const notasService = new NotasService();

  // POST /api/notas/guardar
  app.post('/guardar', {
    // El middleware RBAC exige que el usuario logueado tenga permiso 'grades:write'
    preHandler: [autorizar('grades:write')],
    schema: {
      tags: ['Notas'],
      summary: 'Calcular y guardar notas de un estudiante (Transaccional)',
      security: [{ bearerAuth: [] }],
      body: GuardarNotasInputSchema,
    }
  }, async (request, reply) => {
    // request.user es inyectado de forma segura por el servidor desde el JWT
    const profesorId = request.user.id; 
    
    const resultado = await notasService.guardarNotas(request.body, profesorId);
    
    return reply.send(resultado);
  });
}
