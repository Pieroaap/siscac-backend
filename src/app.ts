import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { serializerCompiler, validatorCompiler, jsonSchemaTransform } from 'fastify-type-provider-zod';
import autenticacionPlugin from './plugins/autenticacion.plugin';
import { configurarErrorHandler } from './shared/errors/error-handler';
import autenticacionController from './modules/autenticacion/autenticacion.controller';
import notasController from './modules/notas/notas.controller';
import estudiantesController from './modules/estudiantes/estudiantes.controller';
import rbacController from './modules/rbac/rbac.controller';
import ciclosController from './modules/ciclos/ciclos.controller';
import cursosController from './modules/cursos/cursos.controller';
import asistenciasController from './modules/asistencias/asistencias.controller';
import matriculasController from './modules/matriculas/matriculas.controller';
import usuariosController from './modules/usuarios/usuarios.controller';
import reportesController from './modules/reportes/reportes.controller';
import importacionesController from './modules/importaciones/importaciones.controller';

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      transport: {
        target: 'pino-pretty',
      },
    },
  });

  // 1. Configurar Zod como validador de Fastify (Type Provider)
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  // Manejo de errores global
  configurarErrorHandler(app);

  // 2. Registro de plugins base
  await app.register(cors, {
    origin: '*', // TODO: Ajustar para producción con la URL del frontend
  });

  // 3. Configuración de Swagger (OpenAPI)
  await app.register(swagger, {
    openapi: {
      info: {
        title: 'SICAC API',
        description: 'Backend API para el Sistema de Control Académico SICAC',
        version: '1.0.0',
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
    transform: jsonSchemaTransform,
  });

  await app.register(swaggerUi, {
    routePrefix: '/api/docs',
  });

  // 4. Endpoint de prueba para verificar salud de la API
  app.get('/api/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // 5. Registro de Plugins propios
  await app.register(autenticacionPlugin);

  // 6. Registro de Módulos de Dominio (Controllers)
  await app.register(autenticacionController, { prefix: '/api/auth' });
  await app.register(notasController, { prefix: '/api/notas' });
  await app.register(estudiantesController, { prefix: '/api/estudiantes' });
  app.register(rbacController, { prefix: '/api/rbac' });
  await app.register(ciclosController, { prefix: '/api/ciclos' });
  await app.register(cursosController, { prefix: '/api/cursos' });
  await app.register(asistenciasController, { prefix: '/api/asistencias' });
  await app.register(matriculasController, { prefix: '/api/matriculas' });
  await app.register(usuariosController, { prefix: '/api/usuarios' });
  await app.register(reportesController, { prefix: '/api/reportes' });
  await app.register(importacionesController, { prefix: '/api/importaciones' });

  return app;
}
