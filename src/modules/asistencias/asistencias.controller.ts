import { FastifyInstance } from 'fastify';

export default async function asistenciasController(fastify: FastifyInstance) {
  fastify.get('/', async () => {
    return { mensaje: 'Endpoint de asistencias - Por implementar' };
  });
}
