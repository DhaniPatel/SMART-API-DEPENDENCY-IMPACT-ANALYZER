
import { useEffect, useMemo, useState } from "react";

import { getProjects } from "../services/projectApi";
import { getRepositories } from "../services/repositoryApi";

export function DependencyExplorerPage() {
  const [projects, setProjects] = useState([]);
  const [repositories, setRepositories] = useState([]);

  const [selectedProject, setSelectedProject] = useState("");
  const [selectedRepository, setSelectedRepository] = useState("");
  const [selectedFile, setSelectedFile] = useState("");

  const [search, setSearch] = useState("");

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingRepositories, setLoadingRepositories] = useState(false);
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
        console.error(err);
        setError("Unable to load projects.");
      } finally {
        setLoadingProjects(false);
      }
    }

    loadProjects();
  }, []);

  // Load repositories
  useEffect(() => {
    if (!selectedProject) {
      setRepositories([]);
      setSelectedRepository("");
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

        const response = await getRepositories(selectedProject);
        const list = response.data.repositories || [];

        if (!active) return;

        setRepositories(list);

        const scanned = list.find(
          (item) =>
            item.scanStatus === "SCANNED" &&
            item.scanAnalysis?.graph
        );

        if (scanned) {
          setSelectedRepository(scanned._id);
        }
      } catch (err) {
        if (!active) return;

        console.error(err);
        setError("Unable to load repositories.");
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
  const edges = graph?.edges || [];

  // Search files
  const filteredNodes = useMemo(() => {
    return nodes.filter((node) =>
      (node.label || node.id)
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [nodes, search]);

  // Selected file
  const currentNode = nodes.find(
    (node) => node.id === selectedFile
  );

  // Files imported by selected file
  const outgoing = edges.filter(
    (edge) => edge.source === selectedFile
  );

  // Files that import selected file
  const incoming = edges.filter(
    (edge) => edge.target === selectedFile
  );

  function getFileName(id) {
    const node = nodes.find((item) => item.id === id);
    return node?.label || id;
  }

  function getFileType(node) {
    const value = `${node.id} ${node.label}`.toLowerCase();

    if (value.includes("route")) return "ROUTE";
    if (value.includes("controller")) return "CONTROLLER";
    if (value.includes("service")) return "SERVICE";

    return "FILE";
  }

  function typeColor(type) {
    const colors = {
      ROUTE: "bg-cyan-500/20 text-cyan-300",
      CONTROLLER: "bg-purple-500/20 text-purple-300",
      SERVICE: "bg-green-500/20 text-green-300",
      FILE: "bg-slate-600/40 text-slate-300",
    };

    return colors[type] || colors.FILE;
  }

  if (loadingProjects) {
    return <div className="p-8 text-slate-300">Loading projects...</div>;
  }

  return (
    <div className="p-6 md:p-8 space-y-6 text-slate-100">

      <div>
        <p className="text-cyan-400 text-sm font-semibold tracking-widest">
          PHASE 4
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Dependency Explorer
        </h1>

        <p className="text-slate-400 mt-2">
          Explore incoming and outgoing dependencies between files.
        </p>
      </div>

      {/* Select project and repository */}
      <div className="grid md:grid-cols-2 gap-4">

        <div>
          <label className="block text-sm mb-2 text-slate-300">
            Select Project
          </label>

          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700"
          >
            <option value="">Choose project</option>

            {projects.map((project) => (
              <option key={project._id} value={project._id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm mb-2 text-slate-300">
            Select Repository
          </label>

          <select
            value={selectedRepository}
            onChange={(e) => {
              setSelectedRepository(e.target.value);
              setSelectedFile("");
            }}
            disabled={loadingRepositories || !repositories.length}
            className="w-full p-3 rounded-lg bg-slate-900 border border-slate-700"
          >
            <option value="">Choose repository</option>

            {repositories.map((item) => (
              <option key={item._id} value={item._id}>
                {item.fileName || item.githubUrl || item._id}
                {item.scanStatus === "SCANNED" ? " (Scanned)" : ""}
              </option>
            ))}
          </select>
        </div>

      </div>

      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300">
          {error}
        </div>
      )}

      {loadingRepositories && (
        <p className="text-cyan-400">Loading repositories...</p>
      )}

      {repository && !graph && (
        <div className="p-5 rounded-lg bg-yellow-500/10 border border-yellow-500/30 text-yellow-300">
          This repository has not been scanned yet.
        </div>
      )}

      {graph && (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

            <div className="p-5 rounded-xl bg-slate-900 border border-slate-700">
              <p className="text-sm text-slate-400">Total Files</p>
              <h2 className="text-3xl font-bold text-cyan-400 mt-2">
                {nodes.length}
              </h2>
            </div>

            <div className="p-5 rounded-xl bg-slate-900 border border-slate-700">
              <p className="text-sm text-slate-400">Total Dependencies</p>
              <h2 className="text-3xl font-bold text-green-400 mt-2">
                {edges.length}
              </h2>
            </div>

            <div className="p-5 rounded-xl bg-slate-900 border border-slate-700 col-span-2 md:col-span-1">
              <p className="text-sm text-slate-400">Selected File</p>
              <h2 className="text-xl font-bold text-purple-400 mt-2">
                {currentNode ? currentNode.label : "None"}
              </h2>
            </div>

          </div>

          {/* Main Explorer */}
          <div className="grid lg:grid-cols-3 gap-5">

            {/* File list */}
            <div className="rounded-xl bg-slate-900 border border-slate-700 p-4">

              <h2 className="font-semibold text-lg mb-4">
                Repository Files
              </h2>

              <input
                type="text"
                placeholder="Search files..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full p-3 rounded-lg bg-slate-950 border border-slate-700 mb-4 outline-none focus:border-cyan-400"
              />

              <div className="space-y-2 max-h-[500px] overflow-y-auto">

                {filteredNodes.map((node) => {
                  const type = getFileType(node);

                  return (
                    <button
                      key={node.id}
                      onClick={() => setSelectedFile(node.id)}
                      className={`w-full text-left p-3 rounded-lg border transition ${
                        selectedFile === node.id
                          ? "border-cyan-400 bg-cyan-500/10"
                          : "border-slate-700 bg-slate-950 hover:border-slate-500"
                      }`}
                    >
                      <p className="text-sm font-medium break-all">
                        {node.label || node.id}
                      </p>

                      <span className={`inline-block mt-2 px-2 py-1 rounded text-xs ${typeColor(type)}`}>
                        {type}
                      </span>
                    </button>
                  );
                })}

                {filteredNodes.length === 0 && (
                  <p className="text-slate-500 text-sm">
                    No matching files found.
                  </p>
                )}

              </div>
            </div>

            {/* Dependency details */}
            <div className="lg:col-span-2 space-y-5">

              {!selectedFile && (
                <div className="rounded-xl border border-dashed border-slate-600 p-12 text-center">
                  <h2 className="text-xl font-semibold">
                    Select a file
                  </h2>

                  <p className="text-slate-400 mt-2">
                    Choose a file from the repository list to inspect its dependencies.
                  </p>
                </div>
              )}

              {currentNode && (
                <>
                  <div className="rounded-xl bg-slate-900 border border-slate-700 p-5">
                    <p className="text-sm text-slate-400">
                      Selected File
                    </p>

                    <h2 className="text-xl font-bold mt-2 break-all">
                      {currentNode.label}
                    </h2>

                    <p className="text-xs text-slate-500 mt-2 break-all">
                      {currentNode.id}
                    </p>
                  </div>

                  {/* Outgoing */}
                  <div className="rounded-xl bg-slate-900 border border-slate-700 p-5">

                    <div className="flex justify-between items-center mb-4">
                      <h2 className="font-semibold text-lg text-green-400">
                        Outgoing Dependencies
                      </h2>

                      <span className="bg-green-500/10 text-green-300 px-3 py-1 rounded-full text-sm">
                        {outgoing.length}
                      </span>
                    </div>

                    <p className="text-sm text-slate-400 mb-4">
                      Files imported by this file.
                    </p>

                    {outgoing.length === 0 ? (
                      <p className="text-slate-500 text-sm">
                        This file does not import any files in the scanned graph.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {outgoing.map((edge) => (
                          <div
                            key={edge.id}
                            className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-3 rounded-lg bg-slate-950 border border-slate-700"
                          >
                            <button
                              onClick={() => setSelectedFile(edge.target)}
                              className="text-left text-green-300 hover:underline break-all"
                            >
                              {getFileName(edge.target)}
                            </button>

                            <span className="text-xs text-slate-400">
                              {edge.label || "DEPENDENCY"}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>

                  {/* Incoming */}
                  <div className="rounded-xl bg-slate-900 border border-slate-700 p-5">

                    <div className="flex justify-between items-center mb-4">
                      <h2 className="font-semibold text-lg text-cyan-400">
                        Incoming Dependencies
                      </h2>

                      <span className="bg-cyan-500/10 text-cyan-300 px-3 py-1 rounded-full text-sm">
                        {incoming.length}
                      </span>
                    </div>

                    <p className="text-sm text-slate-400 mb-4">
                      Files that import this file.
                    </p>

                    {incoming.length === 0 ? (
                      <p className="text-slate-500 text-sm">
                        No other files depend on this file.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {incoming.map((edge) => (
                          <div
                            key={edge.id}
                            className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-3 rounded-lg bg-slate-950 border border-slate-700"
                          >
                            <button
                              onClick={() => setSelectedFile(edge.source)}
                              className="text-left text-cyan-300 hover:underline break-all"
                            >
                              {getFileName(edge.source)}
                            </button>

                            <span className="text-xs text-slate-400">
                              {edge.label || "DEPENDENCY"}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>
                </>
              )}

            </div>
          </div>
        </>
      )}

    </div>
  );
}
