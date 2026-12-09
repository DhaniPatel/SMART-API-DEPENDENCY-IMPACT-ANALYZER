
import { useEffect, useMemo, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  MarkerType,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import { getProjects } from "../services/projectApi";
import { getRepositories } from "../services/repositoryApi";

function getNodeColor(node) {
  const file = `${node.id} ${node.label}`.toLowerCase();

  if (file.includes("route")) return "#0891b2";
  if (file.includes("controller")) return "#7c3aed";
  if (file.includes("service")) return "#059669";

  return "#475569";
}

function buildGraph(graph) {
  const nodes = graph.nodes.map((node, index) => {
    const columns = 3;

    return {
      id: node.id,
      position: {
        x: (index % columns) * 260,
        y: Math.floor(index / columns) * 150,
      },
      data: {
        label: node.label || node.id,
      },
      style: {
        background: getNodeColor(node),
        color: "#ffffff",
        border: "1px solid #64748b",
        borderRadius: "10px",
        padding: "14px",
        width: 210,
        fontSize: "13px",
        fontWeight: 600,
        textAlign: "center",
      },
    };
  });

  const edges = graph.edges.map((edge, index) => ({
    id: edge.id || `edge-${index}`,
    source: edge.source,
    target: edge.target,
    label: edge.label || "",
    type: "smoothstep",
    animated: true,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      color: "#94a3b8",
    },
    style: {
      stroke: "#94a3b8",
      strokeWidth: 2,
    },
    labelStyle: {
      fill: "#cbd5e1",
      fontSize: 11,
    },
  }));

  return { nodes, edges };
}

export function GraphVisualizationPage() {
  const [projects, setProjects] = useState([]);
  const [repositories, setRepositories] = useState([]);

  const [selectedProject, setSelectedProject] = useState("");
  const [selectedRepository, setSelectedRepository] = useState("");

  const [loadingProjects, setLoadingProjects] = useState(true);
  const [loadingRepositories, setLoadingRepositories] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProjects() {
      try {
        setError("");

        const response = await getProjects();
        const projectList = response.data.projects || [];

        setProjects(projectList);

        if (projectList.length > 0) {
          setSelectedProject(projectList[0]._id);
        }
      } catch (err) {
        console.error("Failed to load projects:", err);
        setError(
          err.response?.data?.message || "Failed to load projects."
        );
      } finally {
        setLoadingProjects(false);
      }
    }

    loadProjects();
  }, []);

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

        const response = await getRepositories(selectedProject);
        const repositoryList = response.data.repositories || [];

        if (!active) return;

        setRepositories(repositoryList);

        const scannedRepository = repositoryList.find(
          (repository) =>
            repository.scanStatus === "SCANNED" &&
            repository.scanAnalysis?.graph
        );

        if (scannedRepository) {
          setSelectedRepository(scannedRepository._id);
        }
      } catch (err) {
        if (!active) return;

        console.error("Failed to load repositories:", err);
        setError(
          err.response?.data?.message ||
            "Failed to load repositories."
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

  const flowData = useMemo(() => {
    if (!graph?.nodes || !graph?.edges) {
      return { nodes: [], edges: [] };
    }

    return buildGraph(graph);
  }, [graph]);

  if (loadingProjects) {
    return (
      <div className="p-8 text-slate-300">
        Loading projects...
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6 text-slate-100">
      <div>
        <p className="text-cyan-400 font-semibold tracking-[0.25em] text-sm">
          PHASE 4
        </p>

        <h1 className="text-3xl font-bold mt-2">
          Graph Visualization
        </h1>

        <p className="text-slate-400 mt-2">
          Explore dependencies between files in your scanned repository.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm text-slate-300 mb-2">
            Select Project
          </label>

          <select
            value={selectedProject}
            onChange={(event) =>
              setSelectedProject(event.target.value)
            }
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
            onChange={(event) =>
              setSelectedRepository(event.target.value)
            }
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

      {!loadingRepositories && !error && projects.length === 0 && (
        <div className="rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-300">
          No projects found. Create a project and upload a repository first.
        </div>
      )}

      {!loadingRepositories &&
        repositories.length === 0 &&
        selectedProject && (
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-6 text-slate-300">
            No repositories found for this project.
          </div>
        )}

      {repository && !graph && (
        <div className="rounded-xl border border-yellow-500/40 bg-yellow-500/10 p-5 text-yellow-200">
          This repository does not have a saved dependency graph yet.
          Please scan the repository first.
        </div>
      )}

      {graph && (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">Total Nodes</p>
              <h2 className="text-3xl font-bold text-cyan-400 mt-2">
                {graph.nodes.length}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
              <p className="text-sm text-slate-400">Total Edges</p>
              <h2 className="text-3xl font-bold text-green-400 mt-2">
                {graph.edges.length}
              </h2>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-900 p-5 col-span-2 md:col-span-1">
              <p className="text-sm text-slate-400">Repository Status</p>
              <h2 className="text-xl font-bold text-green-400 mt-2">
                SCANNED
              </h2>
            </div>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h2 className="text-lg font-semibold mb-4">
              Dependency Graph
            </h2>

            <div className="flex flex-wrap gap-4 mb-4 text-xs text-slate-300">
              <span>🟦 Routes</span>
              <span>🟪 Controllers</span>
              <span>🟩 Services</span>
              <span>⬛ Other files</span>
            </div>

            <div
              className="w-full rounded-lg overflow-hidden"
              style={{ height: "600px" }}
            >
              {flowData.nodes.length > 0 ? (
                <ReactFlow
                  nodes={flowData.nodes}
                  edges={flowData.edges}
                  fitView
                  fitViewOptions={{ padding: 0.2 }}
                  colorMode="dark"
                  nodesDraggable
                  nodesConnectable={false}
                  elementsSelectable
                >
                  <Background color="#334155" gap={20} />
                  <Controls />
                  <MiniMap
                    nodeColor={(node) => node.style?.background || "#475569"}
                    maskColor="rgba(15, 23, 42, 0.7)"
                  />
                </ReactFlow>
              ) : (
                <div className="p-6 text-slate-400">
                  No dependency nodes were found in this graph.
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
