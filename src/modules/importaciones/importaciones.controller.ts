import { FastifyInstance } from 'fastify';

export default async function importacionesController(fastify: FastifyInstance) {
  fastify.post('/bulk', async () => {
    return { mensaje: 'Endpoint de importaciones masivas - Por implementar' };
  });
}
