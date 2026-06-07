import fp from 'fastify-plugin';
import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { createClient } from '@supabase/supabase-js';
import { env } from '../config/environment';
import { db } from '../config/database';
import { roles, permisos, rolPermisos, usuarioRoles } from '../database/schema';
import { eq } from 'drizzle-orm';

// 1. Extendemos el objeto Request de Fastify para que TS reconozca "request.user"
// Esto es el equivalente al SecurityContextHolder de Spring
declare module 'fastify' {
  interface FastifyRequest {
    user: {
      id: string;
      email: string;
      role: string;
      permissions: string[];
    };
  }
}

export default fp(async (fastify: FastifyInstance) => {
  // Inicializamos Supabase Admin (solo debe usarse en el backend con la llave secreta)
  const supabaseAdmin = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });

  fastify.decorateRequest('user', null);

  // 2. Hook 'onRequest': Este filtro se ejecuta antes de cualquier lógica de negocio
  fastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    // Ignoramos la validación para rutas públicas
    const publicRoutes = ['/api/auth/login', '/api/health', '/api/docs'];
    if (publicRoutes.some(route => request.url.startsWith(route))) return;

    // 3. Extraer JWT del header Authorization
    const authHeader = request.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      return reply.status(401).send({ error: 'Token de autenticación no proporcionado' });
    }

    const token = authHeader.substring(7);

    // 4. Validar token contra Supabase Auth
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);
    
    if (error || !user) {
      return reply.status(401).send({ error: 'Token inválido o expirado' });
    }

    // Obtener los permisos y roles reales desde PostgreSQL
    const permisosBD = await db
      .select({ 
        codigo: permisos.codigo, 
        rol_nombre: roles.nombre 
      })
      .from(usuarioRoles)
      .innerJoin(roles, eq(usuarioRoles.rol_id, roles.id))
      .leftJoin(rolPermisos, eq(rolPermisos.rol_id, roles.id))
      .leftJoin(permisos, eq(rolPermisos.permiso_id, permisos.id))
      .where(eq(usuarioRoles.user_id, user.id));

    const userPermissions = permisosBD.map(p => p.codigo).filter(Boolean) as string[];
    const roleName = permisosBD.length > 0 ? permisosBD[0].rol_nombre : 'sin_rol';

    request.user = {
      id: user.id,
      email: user.email || '',
      role: roleName,
      permissions: userPermissions,
    };
  });
});
