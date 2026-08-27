import { useState } from "react";
import { gql } from "graphql-request";
import { graphqlClient } from "../lib/graphql";

interface LoginProps {
  onLogin: () => void;
  onRegister: () => void;
}

interface LoginResponse {
  login: {
    token: string;
  };
}

const LOGIN_MUTATION = gql`
  mutation Login(
    $email: String!
    $password: String!
  ) {
    login(
      email: $email
      password: $password
    ) {
      token
    }
  }
`;

function Login({
  onLogin,
  onRegister
}: LoginProps) {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");


  const handleSubmit = async (
    event: React.FormEvent
  ) => {

    event.preventDefault();

    setError("");
    setLoading(true);

    try {

      const result =
        await graphqlClient.request<LoginResponse>(
          LOGIN_MUTATION,
          {
            email,
            password
          }
        );

      if (!result.login?.token) {
        throw new Error(
          "Login failed: token not received"
        );
      }

      localStorage.setItem(
        "token",
        result.login.token
      );

      onLogin();

    } catch (err) {

      console.error("Login error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Login failed"
      );

    } finally {

      setLoading(false);

    }
  };


  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">

      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow">

        <h1 className="mb-2 text-2xl font-bold">
          SupportDesk
        </h1>

        <p className="mb-6 text-sm text-slate-500">
          Sign in to your account
        </p>


        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}


        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          <div>

            <label className="mb-1 block text-sm font-medium">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
              className="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2"
              placeholder="you@example.com"
            />

          </div>


          <div>

            <label className="mb-1 block text-sm font-medium">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
              className="w-full rounded-lg border px-3 py-2 outline-none focus:ring-2"
              placeholder="••••••••"
            />

          </div>


          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Login"}
          </button>

        </form>


        <div className="mt-6 text-center">

          <span className="text-sm text-slate-500">
            Don't have an account?
          </span>

          <button
            type="button"
            onClick={onRegister}
            className="ml-2 text-sm font-medium underline"
          >
            Register
          </button>

        </div>

      </div>

    </div>
  );
}

export default Login;