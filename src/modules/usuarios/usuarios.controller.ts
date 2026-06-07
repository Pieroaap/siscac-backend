import { FastifyInstance } from 'fastify';

export default async function usuariosController(fastify: FastifyInstance) {
  fastify.get('/', async () => {
    return { mensaje: 'Endpoint de usuarios - Por implementar' };
  });
}
