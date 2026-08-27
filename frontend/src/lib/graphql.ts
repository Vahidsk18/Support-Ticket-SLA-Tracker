import { GraphQLClient } from "graphql-request";

export const graphqlClient = new GraphQLClient(
  "http://localhost:4000/graphql"
);

export const authRequest = <T>(
  query: string,
  variables?: Record<string, unknown>
) => {
  const token = localStorage.getItem("token");

  graphqlClient.setHeader(
    "Authorization",
    token ? `Bearer ${token}` : ""
  );

  return graphqlClient.request<T>(query, variables);
};