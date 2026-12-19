import type { Server } from "http";
import env from "./config/env";
import { connectDB, disconnectDB } from "./config/db";
import app from "./app";

let server: Server | undefined;

async function start(): Promise<void> {
  await connectDB();
  server = app.listen(env.port, () => {
    console.log(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
  });
}

async function shutdown(signal: string): Promise<void> {
  console.log(`${signal} received, shutting down gracefully...`);
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server!.close((err) => (err ? reject(err) : resolve()));
    });
  }
  await disconnectDB();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

start().catch((err: unknown) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
