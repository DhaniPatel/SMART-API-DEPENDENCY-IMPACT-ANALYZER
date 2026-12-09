export default function RepositoryCard({
  repository,
  onStartScan,
}) {
  return (
    <div className="bg-white rounded-xl shadow p-6">

      <h2 className="text-xl font-semibold text-gray-800">
        {repository.fileName}
      </h2>

      <p className="mt-3 text-gray-700">
        <strong>Status:</strong> {repository.status}
      </p>

      <p className="mt-1 text-gray-600">
        <strong>Uploaded:</strong>{" "}
        {new Date(repository.createdAt).toLocaleString()}
      </p>

      <button
        onClick={() => onStartScan(repository)}
        className="mt-6 bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-lg transition"
      >
        Start Scan
      </button>

    </div>
  );
}