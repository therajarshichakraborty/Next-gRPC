# Next.js + gRPC Starter

## Architecture

```
HTTP  app/api/**/route.ts -> users.routes.ts --+
UI    page / users.actions.ts ----------------+-> users.client.ts --gRPC--> server/users.controller.ts
                                                                          -> users.service.ts -> users.repository.ts -> Prisma
```

## Structure

```
app/                     Routes only (pages + api route files re-exporting handlers)
features/<name>/
  <name>.schemas.ts      Zod schemas + types (shared by every layer)
  <name>.client.ts       Typed gRPC client (Next server only)
  <name>.routes.ts       HTTP controllers for app/api
  <name>.actions.ts      Server actions
  components/            Feature UI
  server/                Runs inside grpc-server
    <name>.controller.ts gRPC handlers: validate -> service -> map
    <name>.service.ts    Business logic (throws ApiError)
    <name>.repository.ts Prisma data access
    <name>.mapper.ts     Entity -> proto
  index.ts               Public exports
lib/
  http/                  ApiError, ApiResponse, AsyncHandler
  grpc/client.ts         getClient, unary (Next side)
  grpc/server.ts         unaryHandler, toGrpcError (server side)
  env.ts validator.ts redis.ts rate-limit.ts utils.ts
grpc-server/             db.ts, services.ts (registry), index.ts
proto/ prisma/           Contracts -> generated/
```

## Add a feature

1. `proto/<name>.proto` -> add to `proto:gen`, run `pnpm proto:gen`
2. `server/` repository -> service -> controller; register in `grpc-server/services.ts`
3. `<name>.client.ts`, `<name>.routes.ts`, `<name>.actions.ts`, `components/`
4. Wire `app/api/<name>/route.ts` and pages

## Scripts

`pnpm db:up` (Postgres + Redis) · `pnpm db:down` · `pnpm dev` (Next + gRPC) · `pnpm db:migrate` · `pnpm proto:gen`
