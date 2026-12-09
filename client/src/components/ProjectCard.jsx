export default function ProjectCard({

    project,

    onEdit,

    onDelete

}){

    return(

        <div className="bg-white rounded-xl shadow p-5">

            <h2 className="text-xl font-bold">

                {project.name}

            </h2>

            <p className="mt-2 text-gray-600">

                {project.description}

            </p>

            <div className="mt-4 flex gap-2">

                <button

                    onClick={()=>onEdit(project)}

                    className="bg-yellow-500 text-white px-3 py-1 rounded"

                >

                    Edit

                </button>

                <button

                    onClick={()=>onDelete(project._id)}

                    className="bg-red-600 text-white px-3 py-1 rounded"

                >

                    Delete

                </button>

            </div>

        </div>

    );

}