import "dotenv/config";
import { Server, ServerCredentials } from "@grpc/grpc-js";
import { UserServiceService } from "../generated/proto/user";
import { userService } from "./services/user.service";
import { prisma } from "./db";

const server = new Server();
server.addService(UserServiceService, userService);

const port = process.env.GRPC_PORT ?? "50051";

server.bindAsync(`0.0.0.0:${port}`, ServerCredentials.createInsecure(), (err, boundPort) => {
  if (err) throw err;
  console.log(`gRPC server listening on ${boundPort}`);
});

const shutdown = () => {
  server.tryShutdown(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);