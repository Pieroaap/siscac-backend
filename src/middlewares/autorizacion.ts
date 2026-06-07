import { FastifyRequest, FastifyReply } from 'fastify';

/**
 * Middleware para proteger endpoints según permisos específicos.
 * Es el equivalente a @PreAuthorize("hasAuthority(...)") en Spring Security.
 * 
 * Ejemplo de uso en una ruta: 
 * preHandler: [autorizar('notas:write')]
 */
export function autorizar(...permisosRequeridos: string[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    // Si no hay usuario (el plugin de auth falló o no se ejecutó), denegamos
    if (!request.user) {
      return reply.status(401).send({ error: 'Usuario no autenticado en el contexto' });
    }

    const permisosUsuario = request.user.permissions || [];

    // Verificamos si el usuario tiene TODOS los permisos que la ruta exige
    const tienePermisos = permisosRequeridos.every(permiso => 
      permisosUsuario.includes(permiso)
    );

    if (!tienePermisos) {
      return reply.status(403).send({
        error: 'Acceso denegado',
        mensaje: 'No tienes los privilegios necesarios para esta acción',
        requeridos: permisosRequeridos
      });
    }
  };
}
