import { useEffect, useState } from "react";
import { getProjects } from "../services/projectApi";

export default function RepositoryUploadForm({ onUpload }) {

  const [projects, setProjects] = useState([]);
  const [project, setProject] = useState("");
  const [file, setFile] = useState(null);

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    try {
      const res = await getProjects();
      setProjects(res.data.projects || []);
    } catch (error) {
      console.error(error);
    }
  }

  function submit(e) {
    e.preventDefault();

    if (!project || !file) {
      alert("Please select a project and a ZIP file.");
      return;
    }

    const formData = new FormData();

    formData.append("project", project);
    formData.append("repository", file);

    onUpload(formData);
  }

  return (
    <form
      onSubmit={submit}
      className="bg-white rounded-xl shadow p-6 space-y-6"
    >
      <div>
        <label className="block mb-2 font-medium">
          Select Project
        </label>

        <select
          value={project}
          onChange={(e) => setProject(e.target.value)}
          className="w-full border rounded-lg p-3 text-black"
        >
          <option value="">
            Select Project
          </option>

          {projects.map((p) => (
            <option
              key={p._id}
              value={p._id}
            >
              {p.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block mb-2 font-medium">
          ZIP File
        </label>

        <input
          type="file"
          accept=".zip"
          onChange={(e) => setFile(e.target.files[0])}
          className="block w-full"
        />
      </div>

      <button
        className="bg-blue-600 text-white px-5 py-3 rounded-lg"
      >
        Upload Repository
      </button>
    </form>
  );
}