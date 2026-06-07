import { FastifyInstance } from 'fastify';

export default async function reportesController(fastify: FastifyInstance) {
  fastify.get('/', async () => {
    return { mensaje: 'Endpoint de reportes - Por implementar' };
  });
}
