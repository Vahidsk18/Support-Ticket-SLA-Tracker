import { createServer } from "node:http";
import { createYoga, createSchema } from "graphql-yoga";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

import { resolvers } from "./graphql/resolvers.js";
import { createContext } from "./graphql/context.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schemaPath = path.join(
  __dirname,
  "graphql",
  "schema.graphql"
);

console.log("Loading GraphQL schema from:");
console.log(schemaPath);

const typeDefs = readFileSync(
  schemaPath,
  "utf-8"
);

const yoga = createYoga({
  schema: createSchema({
    typeDefs,
    resolvers
  }),

  context: createContext
});

const server = createServer(yoga);

server.listen(4000, () => {
  console.log(
    "GraphQL server running on http://localhost:4000/graphql"
  );
});