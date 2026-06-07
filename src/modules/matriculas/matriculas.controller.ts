import { FastifyInstance } from 'fastify';

export default async function matriculasController(fastify: FastifyInstance) {
  fastify.get('/', async () => {
    return { mensaje: 'Endpoint de matriculas - Por implementar' };
  });
}
