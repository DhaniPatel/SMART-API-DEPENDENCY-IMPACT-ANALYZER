
import { useEffect, useState } from "react";

import { getProjects } from "../services/projectApi";
import { getRepositories } from "../services/repositoryApi";
import { generateReport } from "../services/reportApi";
import {
  exportPDF,
  exportExcel,
  exportCSV,
  exportJSON,
} from "../utils/reportExport";

export function ReportsPage() {
  const [projects, setProjects] = useState([]);
  const [repositories, setRepositories] = useState([]);

  const [selectedProject, setSelectedProject] = useState("");
  const [selectedRepository, setSelectedRepository] = useState("");
  const [selectedFile, setSelectedFile] = useState("");

  const [report, setReport] = useState(null);

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingRepositories, setLoadingRepositories] = useState(false);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState("");

  // Load projects
  useEffect(() => {
    async function loadProjects() {
      try {
        setLoadingProjects(true);

        const response = await getProjects();

        const projectList =
          response.data.projects ||
          response.data.data?.projects ||
          [];

        setProjects(projectList);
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

  // Load repositories when project changes
  useEffect(() => {
    if (!selectedProject) {
      setRepositories([]);
      setSelectedRepository("");
      setSelectedFile("");
      setReport(null);
      return;
    }

    async function loadRepositories() {
      try {
        setLoadingRepositories(true);
        setError("");
        setRepositories([]);
        setSelectedRepository("");
        setSelectedFile("");
        setReport(null);

        const response = await getRepositories(selectedProject);

        const repositoryList =
          response.data.repositories ||
          response.data.data?.repositories ||
          [];

        setRepositories(repositoryList);
      } catch (err) {
        console.error("Repository loading failed:", err);
        setError(
          err.response?.data?.message ||
          "Unable to load repositories."
        );
      } finally {
        setLoadingRepositories(false);
      }
    }

    loadRepositories();
  }, [selectedProject]);

  // Generate repository report
  async function handleGenerateReport() {
    if (!selectedRepository) {
      setError("Please select a repository.");
      return;
    }

    try {
      setLoadingReport(true);
      setError("");
      setReport(null);
      setSelectedFile("");

      const response = await generateReport(selectedRepository);

      setReport(response.data.data);
    } catch (err) {
      console.error("Report generation failed:", err);
      setError(
        err.response?.data?.message ||
        "Unable to generate report. Please scan the repository first."
      );
    } finally {
      setLoadingReport(false);
    }
  }

  // Run optional impact and risk analysis
  async function handleAnalyzeFile() {
    if (!selectedRepository || !selectedFile) {
      setError("Please select a target file.");
      return;
    }

    try {
      setLoadingReport(true);
      setError("");

      const response = await generateReport(
        selectedRepository,
        selectedFile
      );

      setReport(response.data.data);
    } catch (err) {
      console.error("Impact and risk analysis failed:", err);
      setError(
        err.response?.data?.message ||
        "Unable to analyze the selected file."
      );
    } finally {
      setLoadingReport(false);
    }
  }

  const handleExport = (format) => {
  if (!report) {
    setError("Please generate a report first.");
    return;
  }

  try {
    setError("");

    const exporters = {
      pdf: exportPDF,
      excel: exportExcel,
      csv: exportCSV,
      json: exportJSON,
    };

    exporters[format](report);
  } catch (err) {
    console.error("Report export failed:", err);
    setError("Unable to export report. Please try again.");
  }
};

  const summary = report?.scanSummary || {};
  const graph = report?.graphStatistics || {};
  const endpoints = report?.apiEndpoints || [];
  const graphNodes = report?.graphNodes || [];

  const getMethodStyle = (method) => {
    const styles = {
      GET: "bg-green-500/15 text-green-400 border-green-500/30",
      POST: "bg-blue-500/15 text-blue-400 border-blue-500/30",
      PUT: "bg-orange-500/15 text-orange-400 border-orange-500/30",
      PATCH: "bg-purple-500/15 text-purple-400 border-purple-500/30",
      DELETE: "bg-red-500/15 text-red-400 border-red-500/30",
    };

    return styles[method] ||
      "bg-gray-500/15 text-gray-400 border-gray-500/30";
  };

  const getRiskStyle = (level) => {
    const styles = {
      LOW: "bg-green-500/15 text-green-400 border-green-500/30",
      MEDIUM: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
      HIGH: "bg-orange-500/15 text-orange-400 border-orange-500/30",
      CRITICAL: "bg-red-500/15 text-red-400 border-red-500/30",
    };

    return styles[level] ||
      "bg-gray-500/15 text-gray-400 border-gray-500/30";
  };

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-8 text-white">

      {/* Header */}
      <div className="mb-8">
        <p className="text-cyan-400 text-sm font-semibold tracking-widest">
          PHASE 4
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Reports
        </h1>

        <p className="text-gray-400 mt-2">
          Generate comprehensive repository analysis reports.
        </p>
      </div>

      {/* Repository Selection */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mb-6">
        <h2 className="text-lg font-semibold mb-5">
          Select Repository
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Project
            </label>

            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              disabled={loadingProjects}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-400"
            >
              <option value="">
                {loadingProjects ? "Loading projects..." : "Select a project"}
              </option>

              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Repository
            </label>

            <select
              value={selectedRepository}
              onChange={(e) => {
                setSelectedRepository(e.target.value);
                setSelectedFile("");
                setReport(null);
                setError("");
              }}
              disabled={!selectedProject || loadingRepositories}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-400"
            >
              <option value="">
                {loadingRepositories
                  ? "Loading repositories..."
                  : "Select a repository"}
              </option>

              {repositories.map((repository) => (
                <option key={repository._id} value={repository._id}>
                  {repository.fileName || repository.githubUrl || repository._id}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={handleGenerateReport}
          disabled={!selectedRepository || loadingReport}
          className="mt-6 bg-cyan-500 hover:bg-cyan-400 disabled:bg-gray-600 disabled:cursor-not-allowed text-slate-950 font-semibold px-6 py-3 rounded-lg transition"
        >
          {loadingReport ? "Generating..." : "Generate Report"}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4 mb-6">
          {error}
        </div>
      )}

      {/* Report Preview */}
      {report && (
        <>
          {/* Repository Details */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mb-6">
            <div className="flex flex-col md:flex-row md:justify-between gap-4">
              <div>
                <p className="text-gray-400 text-sm">Repository Report</p>
                <h2 className="text-xl font-bold mt-1">
                  {report.repository?.fileName ||
                    report.repository?.githubUrl ||
                    "Repository"}
                </h2>
                <p className="text-gray-400 text-sm mt-2">
                  Upload type: {report.repository?.uploadType || "N/A"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="border border-green-500/30 bg-green-500/10 text-green-400 rounded-md px-3 py-2 text-sm">
                  {report.repository?.scanStatus || "N/A"}
                </span>

                <span className="border border-slate-700 text-gray-300 rounded-md px-3 py-2 text-sm">
                  {report.repository?.status || "N/A"}
                </span>
              </div>
            </div>
          </div>

          {/* Export Report */}
<div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mb-6">
  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
    <div>
      <h2 className="text-lg font-semibold">
        Export Repository Report
      </h2>

      <p className="text-gray-400 text-sm mt-1">
        Download your analysis in your preferred format.
      </p>
    </div>

    <div className="flex flex-wrap gap-3">
      <button
        onClick={() => handleExport("pdf")}
        className="bg-red-500 hover:bg-red-400 text-white font-semibold px-5 py-2.5 rounded-lg transition"
      >
        Download PDF
      </button>

      <button
        onClick={() => handleExport("excel")}
        className="bg-green-600 hover:bg-green-500 text-white font-semibold px-5 py-2.5 rounded-lg transition"
      >
        Download Excel
      </button>

      <button
        onClick={() => handleExport("csv")}
        className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5 py-2.5 rounded-lg transition"
      >
        Download CSV
      </button>

      <button
        onClick={() => handleExport("json")}
        className="bg-purple-600 hover:bg-purple-500 text-white font-semibold px-5 py-2.5 rounded-lg transition"
      >
        Download JSON
      </button>
    </div>
  </div> 
</div>

          {/* Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total Files", value: summary.totalFiles ?? 0 },
              { label: "JavaScript Files", value: summary.javascriptFiles ?? 0 },
              { label: "API Endpoints", value: endpoints.length },
              { label: "Dependencies", value: graph.totalEdges ?? 0 },
            ].map((item) => (
              <div
                key={item.label}
                className="bg-slate-900 border border-slate-700 rounded-xl p-5"
              >
                <p className="text-gray-400 text-sm">{item.label}</p>
                <h2 className="text-3xl font-bold text-cyan-400 mt-2">
                  {item.value}
                </h2>
              </div>
            ))}
          </div>

          {/* Scan Summary */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-semibold mb-5">
              Scan Summary
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[
                ["Total Files", summary.totalFiles],
                ["JavaScript Files", summary.javascriptFiles],
                ["Route Files", summary.routeFiles],
                ["Controller Files", summary.controllerFiles],
                ["Service Files", summary.serviceFiles],
                ["Graph Nodes", graph.totalNodes],
                ["Graph Edges", graph.totalEdges],
              ].map(([label, value]) => (
                <div key={label} className="border-b border-slate-800 pb-3">
                  <p className="text-gray-400 text-sm">{label}</p>
                  <p className="text-white text-xl font-semibold mt-1">
                    {value ?? 0}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Optional File Analysis */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-semibold">
              Impact and Risk Analysis
            </h2>

            <p className="text-gray-400 text-sm mt-2 mb-5">
              Select a scanned file to calculate its dependency impact and risk.
            </p>

            <div className="flex flex-col md:flex-row gap-4">
              <select
                value={selectedFile}
                onChange={(e) => setSelectedFile(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-400"
              >
                <option value="">Select a target file</option>

                {graphNodes.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.name}
                  </option>
                ))}
              </select>

              <button
                onClick={handleAnalyzeFile}
                disabled={!selectedFile || loadingReport}
                className="bg-purple-500 hover:bg-purple-400 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold px-6 py-3 rounded-lg transition"
              >
                {loadingReport ? "Analyzing..." : "Analyze Selected File"}
              </button>
            </div>

            {graphNodes.length === 0 && (
              <p className="text-yellow-400 text-sm mt-3">
                No graph nodes were returned. Check the backend graphNodes field.
              </p>
            )}

            {report.impactAnalysis && (
              <div className="mt-6 border-t border-slate-700 pt-5">
                <h3 className="font-semibold mb-4">Impact Results</h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    ["Total Affected", report.impactAnalysis.totalAffected],
                    ["Directly Affected", report.impactAnalysis.directAffectedCount],
                    ["Indirectly Affected", report.impactAnalysis.indirectAffectedCount],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="bg-slate-950 rounded-lg p-4"
                    >
                      <p className="text-gray-400 text-sm">{label}</p>
                      <p className="text-2xl font-bold text-cyan-400 mt-2">
                        {value ?? 0}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5">
                  <h4 className="font-medium mb-2">Affected Files</h4>

                  {report.impactAnalysis.affectedFiles?.length > 0 ? (
                    <ul className="list-disc list-inside text-gray-300 space-y-2">
                      {report.impactAnalysis.affectedFiles.map((file, index) => (
                        <li key={`${file}-${index}`} className="break-all">
                          {typeof file === "string" ? file : file.name || file.id}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-400 text-sm">
                      No dependent files are affected.
                    </p>
                  )}
                </div>
              </div>
            )}

            {report.riskAnalysis && (
              <div className="mt-6 border-t border-slate-700 pt-5">
                <h3 className="font-semibold mb-4">Risk Results</h3>

                <div className="flex flex-wrap items-center gap-4">
                  <span className={`border rounded-md px-4 py-2 font-bold ${getRiskStyle(report.riskAnalysis.riskLevel)}`}>
                    {report.riskAnalysis.riskLevel}
                  </span>

                  <span className="text-gray-300">
                    Risk Score: <strong>{report.riskAnalysis.riskScore}/100</strong>
                  </span>
                </div>

                <p className="text-gray-400 mt-3">
                  {report.riskAnalysis.description}
                </p>
              </div>
            )}
          </div>

          {/* API Endpoints */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-semibold mb-5">
              Discovered API Endpoints ({endpoints.length})
            </h2>

            {endpoints.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-700 text-gray-400 text-sm">
                      <th className="py-3 px-3">Method</th>
                      <th className="py-3 px-3">Endpoint</th>
                      <th className="py-3 px-3">Handler</th>
                      <th className="py-3 px-3">Route File</th>
                      <th className="py-3 px-3">Controller File</th>
                    </tr>
                  </thead>

                  <tbody>
                    {endpoints.map((endpoint, index) => (
                      <tr
                        key={`${endpoint.method}-${endpoint.path}-${index}`}
                        className="border-b border-slate-800"
                      >
                        <td className="py-3 px-3">
                          <span className={`inline-block border rounded-md px-3 py-1 text-xs font-bold ${getMethodStyle(endpoint.method)}`}>
                            {endpoint.method}
                          </span>
                        </td>

                        <td className="py-3 px-3 font-mono text-cyan-300 whitespace-nowrap">
                          {endpoint.path}
                        </td>

                        <td className="py-3 px-3 text-gray-200">
                          {endpoint.handler}
                        </td>

                        <td className="py-3 px-3 text-gray-400 text-sm">
                          {endpoint.routeFile}
                        </td>

                        <td className="py-3 px-3 text-gray-400 text-sm">
                          {endpoint.controllerFile || "Not identified"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-gray-400">
                No API endpoints were discovered.
              </p>
            )}
          </div>

          {/* Recommendations */}
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mb-6">
            <h2 className="text-xl font-semibold mb-4">
              Recommendations
            </h2>

            <ul className="space-y-3">
              {(report.recommendations || []).map((recommendation, index) => (
                <li key={index} className="flex gap-3 text-gray-300">
                  <span className="text-cyan-400 font-bold">
                    {index + 1}.
                  </span>
                  <span>{recommendation}</span>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}

      {/* Empty State */}
      {!report && !loadingReport && !error && (
        <div className="bg-slate-900 border border-dashed border-slate-700 rounded-xl p-10 text-center">
          <h2 className="text-xl font-semibold">
            Generate Your Repository Report
          </h2>

          <p className="text-gray-400 mt-2">
            Select a project and scanned repository, then generate a report
            to view scan statistics, dependencies, APIs and recommendations.
          </p>
        </div>
      )}
    </div>
  );
}
