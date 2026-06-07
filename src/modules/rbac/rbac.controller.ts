import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { RbacService } from './rbac.service';
import { AsignarRolInputSchema, AsignarPermisosInputSchema } from './rbac.schemas';
import { autorizar } from '../../middlewares/autorizacion';

export default async function rbacController(fastify: FastifyInstance) {
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  const rbacService = new RbacService();

  app.get('/usuarios', {
    preHandler: [autorizar('rbac:write')],
    schema: {
      tags: ['RBAC'],
      summary: 'Listar todos los usuarios del sistema',
      security: [{ bearerAuth: [] }]
    }
  }, async (request, reply) => {
    const usuarios = await rbacService.getUsuarios();
    return reply.send(usuarios);
  });

  app.get('/roles', {
    preHandler: [autorizar('rbac:write')],
    schema: {
      tags: ['RBAC'],
      summary: 'Listar roles del sistema',
      security: [{ bearerAuth: [] }]
    }
  }, async (request, reply) => {
    const roles = await rbacService.getRoles();
    return reply.send(roles);
  });

  app.get('/permisos', {
    preHandler: [autorizar('rbac:write')],
    schema: {
      tags: ['RBAC'],
      summary: 'Listar catálogo de permisos',
      security: [{ bearerAuth: [] }]
    }
  }, async (request, reply) => {
    const permisos = await rbacService.getPermisos();
    return reply.send(permisos);
  });

  app.get('/roles/:id/permisos', {
    preHandler: [autorizar('rbac:write')],
    schema: {
      tags: ['RBAC'],
      summary: 'Listar permisos asignados a un rol',
      security: [{ bearerAuth: [] }]
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const permisos = await rbacService.getRolPermisos(id);
    return reply.send(permisos);
  });

  app.put('/usuarios/:id/rol', {
    preHandler: [autorizar('rbac:write')],
    schema: {
      tags: ['RBAC'],
      summary: 'Asignar un rol a un usuario',
      security: [{ bearerAuth: [] }],
      body: AsignarRolInputSchema
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { rolId } = request.body;
    const adminId = request.user.id;
    
    const resultado = await rbacService.asignarRol(id, rolId, adminId);
    return reply.send(resultado);
  });

  app.put('/roles/:id/permisos', {
    preHandler: [autorizar('rbac:write')],
    schema: {
      tags: ['RBAC'],
      summary: 'Actualizar la matriz de permisos de un rol',
      security: [{ bearerAuth: [] }],
      body: AsignarPermisosInputSchema
    }
  }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { permisosIds } = request.body;
    
    const resultado = await rbacService.asignarPermisos(id, permisosIds);
    return reply.send(resultado);
  });
}
