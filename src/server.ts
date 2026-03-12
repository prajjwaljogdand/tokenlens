import { app } from "./app";
import { env } from "./config/env";
import { cacheService } from "./services/cache.service";

const startServer = async (): Promise<void> => {
  await cacheService.connect();

  const server = app.listen(env.PORT, () => {
    console.log(`tokenlens-api listening on port ${env.PORT}`);
  });

  const shutdown = async (): Promise<void> => {
    await cacheService.disconnect();
    server.close(() => {
      process.exit(0);
    });
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
};

startServer().catch((error) => {
  console.error(`Failed to start server: ${String(error)}\n`);
  process.exit(1);
});
