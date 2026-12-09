
import { useEffect, useMemo, useState } from "react";

import { getProjects } from "../services/projectApi";
import { getRepositories } from "../services/repositoryApi";
import { getApiEndpoints } from "../services/apiExplorerApi";

export function ApiExplorerPage() {
  const [projects, setProjects] = useState([]);
  const [repositories, setRepositories] = useState([]);

  const [selectedProject, setSelectedProject] = useState("");
  const [selectedRepository, setSelectedRepository] = useState("");

  const [endpoints, setEndpoints] = useState([]);
  const [search, setSearch] = useState("");

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingRepositories, setLoadingRepositories] = useState(false);
  const [loadingEndpoints, setLoadingEndpoints] = useState(false);

  const [error, setError] = useState("");

  // Load projects when the page opens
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
          err.response?.data?.message ||
          "Unable to load projects."
        );
      } finally {
        setLoadingProjects(false);
      }
    }

    loadProjects();
  }, []);

  // Load repositories when a project is selected
  useEffect(() => {
    if (!selectedProject) {
      setRepositories([]);
      setSelectedRepository("");
      setEndpoints([]);
      return;
    }

    async function loadRepositories() {
      try {
        setLoadingRepositories(true);
        setError("");

        setSelectedRepository("");
        setEndpoints([]);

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

  // Fetch discovered API endpoints
  async function loadEndpoints() {
    if (!selectedRepository) {
      setError("Please select a repository.");
      return;
    }

    try {
      setLoadingEndpoints(true);
      setError("");
      setEndpoints([]);

      const response = await getApiEndpoints(selectedRepository);

      const result = response.data.data;

      setEndpoints(result?.apiEndpoints || []);
    } catch (err) {
      console.error("API endpoint loading failed:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load API endpoints. Please scan the repository first."
      );
    } finally {
      setLoadingEndpoints(false);
    }
  }

  // Search endpoints
  const filteredEndpoints = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return endpoints;

    return endpoints.filter((endpoint) =>
      [
        endpoint.method,
        endpoint.path,
        endpoint.handler,
        endpoint.routeFile,
        endpoint.controllerFile,
      ]
        .filter(Boolean)
        .some((value) =>
          value.toLowerCase().includes(query)
        )
    );
  }, [endpoints, search]);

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

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-8 text-white">

      {/* Page Header */}
      <div className="mb-8">
        <p className="text-cyan-400 text-sm font-semibold tracking-widest">
          PHASE 1
        </p>

        <h1 className="text-3xl font-bold mt-2">
          API Explorer
        </h1>

        <p className="text-gray-400 mt-2">
          Explore automatically discovered API endpoints in your repository.
        </p>
      </div>

      {/* Project and Repository Selection */}
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 mb-6">

        <h2 className="text-lg font-semibold mb-5">
          Select Repository
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* Project Selection */}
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
                {loadingProjects
                  ? "Loading projects..."
                  : "Select a project"}
              </option>

              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          {/* Repository Selection */}
          <div>
            <label className="block text-sm text-gray-300 mb-2">
              Repository
            </label>

            <select
              value={selectedRepository}
              onChange={(e) => setSelectedRepository(e.target.value)}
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
          onClick={loadEndpoints}
          disabled={!selectedRepository || loadingEndpoints}
          className="mt-6 bg-cyan-500 hover:bg-cyan-400 disabled:bg-gray-600 disabled:cursor-not-allowed text-slate-950 font-semibold px-6 py-3 rounded-lg transition"
        >
          {loadingEndpoints ? "Loading APIs..." : "Load APIs"}
        </button>

      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4 mb-6">
          {error}
        </div>
      )}

      {/* API Statistics */}
      {endpoints.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
            <p className="text-gray-400 text-sm">
              Total Endpoints
            </p>

            <h2 className="text-3xl font-bold text-cyan-400 mt-2">
              {endpoints.length}
            </h2>
          </div>

          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
            <p className="text-gray-400 text-sm">
              GET Requests
            </p>

            <h2 className="text-3xl font-bold text-green-400 mt-2">
              {endpoints.filter((api) => api.method === "GET").length}
            </h2>
          </div>

          <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
            <p className="text-gray-400 text-sm">
              POST Requests
            </p>

            <h2 className="text-3xl font-bold text-blue-400 mt-2">
              {endpoints.filter((api) => api.method === "POST").length}
            </h2>
          </div>

        </div>
      )}

      {/* API Endpoint List */}
      {endpoints.length > 0 && (
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">

            <div>
              <h2 className="text-xl font-semibold">
                Discovered API Endpoints
              </h2>

              <p className="text-sm text-gray-400 mt-1">
                {filteredEndpoints.length} of {endpoints.length} endpoints
              </p>
            </div>

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search APIs..."
              className="w-full md:w-72 bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-cyan-400"
            />

          </div>

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead>
                <tr className="border-b border-slate-700 text-gray-400 text-sm">
                  <th className="py-4 px-3">Method</th>
                  <th className="py-4 px-3">Endpoint</th>
                  <th className="py-4 px-3">Handler</th>
                  <th className="py-4 px-3">Route File</th>
                  <th className="py-4 px-3">Controller File</th>
                </tr>
              </thead>

              <tbody>

                {filteredEndpoints.map((endpoint, index) => (
                  <tr
                    key={`${endpoint.method}-${endpoint.path}-${index}`}
                    className="border-b border-slate-800 hover:bg-slate-800/60 transition"
                  >

                    <td className="py-4 px-3">
                      <span
                        className={`inline-block border rounded-md px-3 py-1 text-xs font-bold ${getMethodStyle(endpoint.method)}`}
                      >
                        {endpoint.method}
                      </span>
                    </td>

                    <td className="py-4 px-3 font-mono text-cyan-300 whitespace-nowrap">
                      {endpoint.path}
                    </td>

                    <td className="py-4 px-3 text-gray-200">
                      {endpoint.handler}
                    </td>

                    <td className="py-4 px-3 text-gray-400 text-sm whitespace-nowrap">
                      {endpoint.routeFile}
                    </td>

                    <td className="py-4 px-3 text-gray-400 text-sm whitespace-nowrap">
                      {endpoint.controllerFile || "Not identified"}
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

            {filteredEndpoints.length === 0 && (
              <p className="text-center text-gray-400 py-8">
                No matching API endpoints found.
              </p>
            )}

          </div>

        </div>
      )}

      {/* Empty State */}
      {!loadingEndpoints &&
        endpoints.length === 0 &&
        selectedRepository &&
        !error && (
          <div className="bg-slate-900 border border-dashed border-slate-700 rounded-xl p-10 text-center">
            <h2 className="text-xl font-semibold">
              No API Endpoints Found
            </h2>

            <p className="text-gray-400 mt-2">
              No Express API endpoints were discovered in this repository.
              Make sure the repository has been scanned.
            </p>
          </div>
        )}

      {!selectedRepository && !error && (
        <div className="bg-slate-900 border border-dashed border-slate-700 rounded-xl p-10 text-center">
          <h2 className="text-xl font-semibold">
            Explore Your APIs
          </h2>

          <p className="text-gray-400 mt-2">
            Select a project and repository to view automatically discovered API endpoints.
          </p>
        </div>
      )}

    </div>
  );
}
