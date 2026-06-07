import { FastifyInstance } from 'fastify';
import { ZodError } from 'zod';

export function configurarErrorHandler(app: FastifyInstance) {
  app.setErrorHandler(function (error, request, reply) {
    
    // Captura errores puros de Zod (ej: un parsing fallido manual)
    if (error instanceof ZodError) {
      return reply.status(400).send({
        error: 'Error de validación (Zod)',
        detalles: error.issues,
      });
    }

    // Captura errores generados por el TypeProvider de Fastify
    if (error.code === 'FST_ERR_VALIDATION') {
      return reply.status(400).send({
        error: 'Datos de entrada inválidos',
        mensaje: error.message,
      });
    }

    // Error interno genérico (Registramos el error real en consola)
    this.log.error(error);
    
    const statusCode = error.statusCode || 500;
    const isProd = process.env.NODE_ENV === 'production';
    
    reply.status(statusCode).send({
      error: statusCode === 500 ? 'Error interno del servidor' : error.message,
      // No enviamos la traza en producción por seguridad
      stack: isProd ? undefined : error.stack,
    });
  });
}
