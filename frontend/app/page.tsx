"use client";

import { useState } from "react";

export default function Home() {
  const [owner, setOwner] = useState("");
  const [repo, setRepo] = useState("");
  const [token, setToken] = useState("");

  const [workflow, setWorkflow] = useState<any>(null);
  const [jobs, setJobs] = useState<any[]>([]);
  const [codeAlerts, setCodeAlerts] = useState<any[]>([]);
  const [depAlerts, setDepAlerts] = useState<any[]>([]);

  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const fetchData = async () => {
    const workflowRes = await fetch(`${API_URL}/workflows`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ owner, repo, token }),
    });

    const workflowData = await workflowRes.json();
    setWorkflow(workflowData);

    const jobsRes = await fetch(`${API_URL}/jobs`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        owner,
        repo,
        run_id: workflowData.run_id,
        token,
      }),
    });

    setJobs(await jobsRes.json());

    const codeRes = await fetch(`${API_URL}/code-scanning`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ owner, repo, token }),
    });

    setCodeAlerts(await codeRes.json());

    const depRes = await fetch(`${API_URL}/dependabot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ owner, repo, token }),
    });

    setDepAlerts(await depRes.json());
  };

  return (
    <div className="p-10 space-y-4">
      <h1 className="text-3xl font-bold">DevSecOps Dashboard</h1>

      <input
        className="border p-2 block"
        placeholder="Owner"
        onChange={(e) => setOwner(e.target.value)}
      />

      <input
        className="border p-2 block"
        placeholder="Repo"
        onChange={(e) => setRepo(e.target.value)}
      />

      <input
        className="border p-2 block"
        type="password"
        placeholder="GitHub Token"
        onChange={(e) => setToken(e.target.value)}
      />

      <button
        onClick={fetchData}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Scan
      </button>

      {workflow && (
        <div className="bg-gray-100 p-4 rounded">
          <h2 className="text-xl font-semibold">Latest Workflow</h2>
          <p>Status: {workflow.status}</p>
          <p>Name: {workflow.name}</p>
          <p>Date: {workflow.created_at}</p>
        </div>
      )}

      <div>
        <h2 className="text-xl font-semibold">Jobs</h2>
        {jobs.map((job) => (
          <div key={job.id}>
            {job.name} - {job.conclusion}
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-semibold">
          Code Alerts: {codeAlerts.length}
        </h2>
      </div>

      <div>
        <h2 className="text-xl font-semibold">
          Dependabot Alerts: {depAlerts.length}
        </h2>
      </div>
    </div>
  );
}
