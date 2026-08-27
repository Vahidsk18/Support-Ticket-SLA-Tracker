import { useCallback, useEffect, useState } from "react";
import { gql } from "graphql-request";
import { authRequest } from "../../lib/graphql";

const GET_DASHBOARD = gql`
  query GetDashboard {
    dashboard {
      total
      open
      inProgress
      resolved
      closed
    }
  }
`;

interface DashboardData {
  dashboard: {
    total: number;
    open: number;
    inProgress: number;
    resolved: number;
    closed: number;
  };
}

function Dashboard() {
  const [data, setData] =
    useState<DashboardData["dashboard"] | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      setError("Authentication required.");
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response =
        await authRequest<DashboardData>(
          GET_DASHBOARD
        );

      setData(response.dashboard);
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load dashboard"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <p className="text-sm text-slate-500">
          Loading dashboard...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="text-lg font-semibold text-red-800">
          Unable to load dashboard
        </h2>

        <p className="mt-2 text-sm text-red-600">
          {error}
        </p>

        <button
          onClick={loadDashboard}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Overview of your support tickets and SLA performance.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat
          label="Total"
          value={data.total}
        />

        <Stat
          label="Open"
          value={data.open}
        />

        <Stat
          label="In Progress"
          value={data.inProgress}
        />

        <Stat
          label="Resolved"
          value={data.resolved}
        />

        <Stat
          label="Closed"
          value={data.closed}
        />
      </div>
    </div>
  );
}

interface StatProps {
  label: string;
  value: number;
}

function Stat({ label, value }: StatProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-3xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

export default Dashboard;