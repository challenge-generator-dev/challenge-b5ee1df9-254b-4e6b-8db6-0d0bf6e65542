import type { Server } from 'node:http';
import { startServer } from './server';

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return error.stack ?? error.message;
  }
  return String(error);
}

function registerShutdownHandlers(server: Server): void {
  let shuttingDown = false;

  const shutdown = (signal: NodeJS.Signals): void => {
    if (shuttingDown) {
      return;
    }
    shuttingDown = true;
    console.log(`[server] ${signal} received, closing the HTTP server.`);

    server.close((error?: Error) => {
      if (error) {
        console.error(`[server] Error while closing the HTTP server: ${error.message}`);
        process.exitCode = 1;
        return;
      }
      console.log('[server] HTTP server closed.');
    });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

export function bootstrap(): Server {
  return startServer();
}

if (require.main === module) {
  try {
    const server = bootstrap();
    registerShutdownHandlers(server);
  } catch (error) {
    console.error(`[bootstrap] Unable to start the Orders API: ${describeError(error)}`);
    process.exitCode = 1;
  }
}