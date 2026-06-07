import { buildApp } from './app';
import { env } from './config/environment';

async function start() {
  const app = await buildApp();

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
    app.log.info(`🚀 SICAC API corriendo exitosamente`);
    app.log.info(`📚 Documentación Swagger UI disponible en http://${env.HOST}:${env.PORT}/api/docs`);
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
