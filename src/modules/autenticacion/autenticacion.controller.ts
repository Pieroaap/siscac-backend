import { FastifyInstance } from 'fastify';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import { AutenticacionService } from './autenticacion.service';
import { LoginSchema, LoginResponseSchema, AuthMeResponseSchema } from './autenticacion.schemas';

export default async function autenticacionController(fastify: FastifyInstance) {
  // Inyectamos el TypeProvider de Zod para autocompletado nativo
  const app = fastify.withTypeProvider<ZodTypeProvider>();
  const authService = new AutenticacionService();

  // POST /api/auth/login
  app.post('/login', {
    schema: {
      tags: ['Autenticación'],
      summary: 'Iniciar sesión con correo y contraseña',
      body: LoginSchema,
      response: {
        200: LoginResponseSchema
      }
    }
  }, async (request, reply) => {
    const data = await authService.login(request.body);
    return reply.send(data);
  });

  // GET /api/auth/me
  // Esta ruta requiere JWT en el header Authorization. El plugin autenticacion.plugin.ts 
  // ya se encargó de interceptarlo y llenar el objeto `request.user`.
  app.get('/me', {
    schema: {
      tags: ['Autenticación'],
      summary: 'Obtener perfil del usuario y navegación (RBAC)',
      security: [{ bearerAuth: [] }],
      response: {
        200: AuthMeResponseSchema
      }
    }
  }, async (request, reply) => {
    // Si la ejecución llega a este punto, significa que el JWT es legítimo
    const { id, email } = request.user;
    
    // Pasamos el control al Servicio para que arme el perfil y los menús
    const profile = await authService.getAuthProfile(id, email);
    
    return reply.send(profile);
  });
}
