import { useState } from "react";

export default function ProjectForm({
    initialData,
    onSubmit,
    buttonText = "Save",
}) {

    const [name, setName] = useState(initialData?.name || "");
    const [description, setDescription] = useState(initialData?.description || "");

    const submit = (e) => {
        e.preventDefault();

        onSubmit({
            name,
            description,
        });
    };

    return (
        <form
            onSubmit={submit}
            className="space-y-5 bg-white rounded-xl p-6 shadow-lg"
        >

            <div>
                <label className="block mb-2 text-sm font-semibold text-gray-800">
                    Project Name
                </label>

                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter project name"
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
            </div>

            <div>
                <label className="block mb-2 text-sm font-semibold text-gray-800">
                    Description
                </label>

                <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter project description"
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
            </div>

            <button
                type="submit"
                className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700"
            >
                {buttonText}
            </button>

        </form>
    );
}