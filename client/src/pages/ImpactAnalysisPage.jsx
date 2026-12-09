
import { useEffect, useMemo, useState } from "react";

import { getProjects } from "../services/projectApi";
import { getRepositories } from "../services/repositoryApi";
import { analyzeImpact, analyzeRisk } from "../services/impactApi";

export function ImpactAnalysisPage() {
  const [projects, setProjects] = useState([]);
  const [repositories, setRepositories] = useState([]);

  const [selectedProject, setSelectedProject] = useState("");
  const [selectedRepository, setSelectedRepository] = useState("");
  const [selectedFile, setSelectedFile] = useState("");

  const [impactResult, setImpactResult] = useState(null);
  const [riskResult, setRiskResult] = useState(null);

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingRepositories, setLoadingRepositories] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  // Load projects
  useEffect(() => {
    async function loadProjects() {
      try {
        const response = await getProjects();
        const list = response.data.projects || [];

        setProjects(list);

        if (list.length > 0) {
          setSelectedProject(list[0]._id);
        }
      } catch (err) {
        console.error("Project loading failed:", err);
        setError(
          err.response?.data?.message || "Unable to load projects."
        );
      } finally {
        setLoadingProjects(false);
      }
    }

    loadProjects();
  }, []);

  // Load repositories for selected project
  useEffect(() => {
    if (!selectedProject) {
      setRepositories([]);
      setSelectedRepository("");
      setSelectedFile("");
      setImpactResult(null);
      setRiskResult(null);
      return;
    }

    let active = true;

    async function loadRepositories() {
      try {
        setLoadingRepositories(true);
        setError("");
        setRepositories([]);
        setSelectedRepository("");
        setSelectedFile("");
        setImpactResult(null);
        setRiskResult(null);

        const response = await getRepositories(selectedProject);
        const list = response.data.repositories || [];

        if (!active) return;

        setRepositories(list);

        const scanned = list.find(
          (repository) =>
            repository.scanStatus === "SCANNED" &&
            repository.scanAnalysis?.graph
        );

        if (scanned) {
          setSelectedRepository(scanned._id);
        }
      } catch (err) {
        if (!active) return;

        console.error("Repository loading failed:", err);
        setError(
          err.response?.data?.message ||
            "Unable to load repositories."
        );
      } finally {
        if (active) setLoadingRepositories(false);
      }
    }

    loadRepositories();

    return () => {
      active = false;
    };
  }, [selectedProject]);

  const repository = repositories.find(
    (item) => item._id === selectedRepository
  );

  const graph = repository?.scanAnalysis?.graph;

  const nodes = graph?.nodes || [];

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedFile),
    [nodes, selectedFile]
  );

  function handleFileChange(event) {
    setSelectedFile(event.target.value);
    setImpactResult(null);
    setRiskResult(null);
    setError("");
  }

  function handleRepositoryChange(event) {
    setSelectedRepository(event.target.value);
    setSelectedFile("");
    setImpactResult(null);
    setRiskResult(null);
    setError("");
  }

  async function runAnalysis() {
    if (!selectedRepository || !selectedFile) {
      setError("Please select a repository and a file.");
      return;
    }

    try {
      setAnalyzing(true);
      setError("");
      setImpactResult(null);
      setRiskResult(null);

      // Run impact and risk analysis
      const [impactResponse, riskResponse] = await Promise.all([
        analyzeImpact(selectedRepository, selectedFile),
        analyzeRisk(selectedRepository, selectedFile),
      ]);

      const impactData = impactResponse.data?.data;
      const riskData = riskResponse.data?.data;

      if (!impactData || !riskData) {
        throw new Error("The analysis APIs returned an invalid response.");
      }

      setImpactResult(impactData);
      setRiskResult(riskData);

    } catch (err) {
      console.error("Impact/Risk analysis failed:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Analysis failed. Please try again."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  function riskColor(level) {
    switch (level?.toUpperCase()) {
      case "LOW":
        return "text-green-400 bg-green-500/10 border-green-500/30";
      case "MEDIUM":
        return "text-yellow-400 bg-yellow-500/10 border-yellow-500/30";
      case "HIGH":
        return "text-orange-400 bg-orange-500/10 border-orange-500/30";
      case "CRITICAL":
        return "text-red-400 bg-red-500/10 border-red-500/30";
      default:
        return "text-slate-300 bg-slate-700/30 border-slate-600";
    }
  }

  if (loadingProjects) {
    return (
      <div className="p-8 text-slate-300">
        Loading projects...
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6 text-slate-100">

      {/* Page heading */}
      <div>
        <p className="text-cyan-400 text-sm font-semibold tracking-widest">
          PHASE 4
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Impact Analysis
        </h1>

        <p className="text-slate-400 mt-2">
          Identify affected files and evaluate the risk of code changes.
        </p>
      </div>

      {/* Project and repository selection */}
      <div className="grid md:grid-cols-2 gap-4">

        <div>
          <label className="block text-sm text-slate-300 mb-2">
            Select Project
          </label>

          <select
            value={selectedProject}
            onChange={(event) => setSelectedProject(event.target.value)}
            className="w-full rounded-lg bg-slate-900 border border-slate-700 p-3 text-white"
          >
            <option value="">Choose a project</option>

            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm text-slate-300 mb-2">
            Select Repository
          </label>

          <select
            value={selectedRepository}
            onChange={handleRepositoryChange}
            disabled={loadingRepositories || !repositories.length}
            className="w-full rounded-lg bg-slate-900 border border-slate-700 p-3 text-white disabled:opacity-50"
          >
            <option value="">Choose a repository</option>

            {repositories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.fileName || item.githubUrl || item._id}
                {item.scanStatus === "SCANNED" ? " (Scanned)" : ""}
              </option>
            ))}
          </select>
        </div>

      </div>

      {loadingRepositories && (
        <p className="text-cyan-400">
          Loading repositories...
        </p>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-red-300">
          {error}
        </div>
      )}

      {!loadingRepositories && projects.length === 0 && (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-300">
          No projects found. Create a project first.
        </div>
      )}

      {selectedProject && !loadingRepositories && repositories.length === 0 && (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-300">
          No repositories found for this project.
        </div>
      )}

      {repository && !graph && (
        <div className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-5 text-yellow-200">
          This repository has not been scanned yet. Scan it before running impact analysis.
        </div>
      )}

      {/* File selection */}
      {graph && (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 space-y-4">

          <div>
            <h2 className="text-lg font-semibold">
              Select Target File
            </h2>

            <p className="text-sm text-slate-400 mt-1">
              Choose the file you plan to modify or delete.
            </p>
          </div>

          <select
            value={selectedFile}
            onChange={handleFileChange}
            className="w-full rounded-lg bg-slate-950 border border-slate-700 p-3 text-white"
          >
            <option value="">Choose a file</option>

            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.label || node.id}
              </option>
            ))}
          </select>

          {selectedNode && (
            <div className="text-sm text-slate-400 break-all">
              Selected path: {selectedNode.id}
            </div>
          )}

          <button
            onClick={runAnalysis}
            disabled={!selectedFile || analyzing}
            className="rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-semibold px-6 py-3 transition"
          >
            {analyzing ? "Analyzing..." : "Run Impact & Risk Analysis"}
          </button>

        </div>
      )}

      {/* Analysis results */}
      {impactResult && riskResult && (
        <div className="space-y-5">

          <div>
            <h2 className="text-2xl font-bold">
              Analysis Results
            </h2>

            <p className="text-sm text-slate-400 mt-1 break-all">
              Target: {impactResult.target?.name || selectedNode?.label}
            </p>
          </div>

          {/* Statistics */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">

            <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">
                Total Affected Files
              </p>

              <h2 className="text-3xl font-bold text-cyan-400 mt-2">
                {impactResult.totalAffected ?? 0}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">
                Risk Score
              </p>

              <h2 className="text-3xl font-bold text-yellow-400 mt-2">
                {riskResult.riskScore ?? 0}/100
              </h2>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">
                Risk Level
              </p>

              <div className={`inline-block mt-3 px-4 py-2 rounded-lg border font-bold ${riskColor(riskResult.riskLevel)}`}>
                {riskResult.riskLevel || "UNKNOWN"}
              </div>
            </div>

          </div>

          {/* Risk description */}
          <div className={`rounded-xl border p-5 ${riskColor(riskResult.riskLevel)}`}>
            <h3 className="font-semibold mb-2">
              Risk Assessment
            </h3>

            <p className="text-sm">
              {riskResult.description || "No risk description available."}
            </p>
          </div>

          {/* Affected files */}
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">

            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="text-lg font-semibold">
                Affected Files
              </h3>

              <span className="text-sm text-cyan-300 bg-cyan-500/10 px-3 py-1 rounded-full">
                {impactResult.affectedFiles?.length || 0} files
              </span>
            </div>

            {!impactResult.affectedFiles?.length ? (
              <p className="text-slate-400 text-sm">
                No dependent files are affected by the selected file.
              </p>
            ) : (
              <div className="space-y-3">
                {impactResult.affectedFiles.map((file, index) => (
                  <div
                    key={file.id || index}
                    className="rounded-lg border border-slate-700 bg-slate-950 p-4"
                  >
                    <p className="font-medium text-cyan-300 break-all">
                      {file.name || file.id}
                    </p>

                    <p className="text-xs text-slate-500 mt-1 break-all">
                      {file.id}
                    </p>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Optional engine details */}
          {(impactResult.directAffectedFiles ||
            impactResult.indirectAffectedFiles) && (
            <div className="grid md:grid-cols-2 gap-4">

              <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                <h3 className="font-semibold text-green-400">
                  Directly Affected Files
                </h3>

                <p className="text-2xl font-bold mt-2">
                  {impactResult.directAffectedFiles?.length || 0}
                </p>
              </div>

              <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
                <h3 className="font-semibold text-purple-400">
                  Indirectly Affected Files
                </h3>

                <p className="text-2xl font-bold mt-2">
                  {impactResult.indirectAffectedFiles?.length || 0}
                </p>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
