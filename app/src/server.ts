import { createServer as createNodeHttpServer, type Server } from 'node:http';
import { createApp } from './app';
import { loadConfig, type AppConfig } from './infrastructure/config/app.config';

/**
 * Construye el servidor sin abrir el puerto ni contactar servicios externos.
 * Esta separación permite probar la aplicación HTTP sin dejar sockets abiertos.
 */
export function createHttpServer(config: AppConfig = loadConfig()): Server {
  const app = createApp(config);
  const server = createNodeHttpServer(app);

  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;

  return server;
}

/**
 * Arranca únicamente el listener HTTP. Los clientes de DynamoDB se crean de
 * forma diferida en la primera operación, por lo que una dependencia externa
 * caída no impide que el proceso quede escuchando.
 */
export function startServer(config: AppConfig = loadConfig()): Server {
  const server = createHttpServer(config);

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`[server] Port ${config.port} is already in use.`);
    } else {
      console.error(`[server] HTTP server error: ${error.message}`);
    }
    process.exitCode = 1;
  });

  server.listen(config.port, '0.0.0.0', () => {
    console.log(`[server] Orders API listening on http://localhost:${config.port}`);
    console.log(`[server] Health check available at http://localhost:${config.port}/health`);
    console.log(
      `[server] DynamoDB table configured as ${config.dynamoDbTableName} in ${config.awsRegion}.`
    );
  });

  return server;
}

export const createServer = createHttpServer;