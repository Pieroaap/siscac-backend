import { FastifyInstance } from 'fastify';

export default async function cursosController(fastify: FastifyInstance) {
  fastify.get('/', async () => {
    return { mensaje: 'Endpoint de cursos - Por implementar' };
  });
}
