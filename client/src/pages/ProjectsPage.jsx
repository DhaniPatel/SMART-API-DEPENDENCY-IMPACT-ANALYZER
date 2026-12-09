import { useEffect, useState } from "react";

import ProjectForm from "../components/ProjectForm";
import ProjectCard from "../components/ProjectCard";

import {
  getProjects,
  createProject,
  deleteProject,
  updateProject,
} from "../services/projectApi";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [editing, setEditing] = useState(null);

//   const loadProjects = async () => {
//     try {
//       const res = await getProjects();

//       // Backend returns:
//       // { success:true, projects:[...] }

//       setProjects(res.data.projects || []);
//     } catch (error) {
//       console.error("Failed to load projects:", error);
//       setProjects([]);
//     }
//   };

const loadProjects = async () => {

    try {

        const res = await getProjects();

        console.log("Response:", res.data);
        console.log("Projects:", res.data.projects);
        console.log("Is Array:", Array.isArray(res.data.projects));

        setProjects(res.data.projects || []);

    } catch (error) {

        console.error(error);

    }

};

  useEffect(() => {
    loadProjects();
  }, []);
const save = async (data) => {

    console.log("Submitting:", data);

    if (editing) {

        await updateProject(editing._id, data);
        setEditing(null);

    } else {

        await createProject(data);

    }

    loadProjects();

};
//   const save = async (data) => {
//     try {
//       if (editing) {
//         await updateProject(editing._id, data);
//         setEditing(null);
//       } else {
//         await createProject(data);
//       }

//       loadProjects();
//     } catch (error) {
//       console.error(error);
//     }
//   };

  const remove = async (id) => {
    if (!window.confirm("Delete Project?")) return;

    try {
      await deleteProject(id);
      loadProjects();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">
        Projects
      </h1>

      <ProjectForm
        initialData={editing}
        buttonText={editing ? "Update" : "Create"}
        onSubmit={save}
      />

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {(projects || []).map((project) => (
          <ProjectCard
            key={project._id}
            project={project}
            onEdit={setEditing}
            onDelete={remove}
          />
        ))}
      </div>
    </div>
  );
}