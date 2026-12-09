import { useState } from "react";
import { startScan } from "../services/scannerApi";
import RepositoryUploadForm from "../components/RepositoryUploadForm";
import RepositoryCard from "../components/RepositoryCard";

import { uploadRepository } from "../services/repositoryApi";

export function RepositoryUploadPage() {

  const [repository, setRepository] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  async function upload(formData) {

    try {

      const res = await uploadRepository(formData);

      setRepository(res.data.repository);

      alert("Repository uploaded successfully.");

    } catch (error) {

      console.error(error);

      alert(
        error.response?.data?.message ||
        "Repository upload failed."
      );

    }

  }

 async function startScanRepository(repository) {

    try {

        setIsScanning(true);

        const res =
            await startScan(repository._id);

        alert("Scan Completed!");

        console.log(res.data);

    }
    catch (error) {

        console.error(error);

        alert("Scan Failed.");

    }
    finally {

        setIsScanning(false);

    }

}
  return (

    <div className="max-w-5xl mx-auto p-8">

      <h1 className="text-3xl font-bold mb-8">
        Repository Upload
      </h1>

      <RepositoryUploadForm
        onUpload={upload}
      />

      {repository && (

        <div className="mt-8">

          <RepositoryCard
    repository={repository}
    onStartScan={startScanRepository}
/>

        </div>

      )}

      {isScanning && (

        <div className="mt-6 bg-blue-50 border border-blue-300 rounded-xl p-5">

          <h2 className="text-lg font-semibold text-blue-700">
            🔍 Scanner Engine
          </h2>

          <p className="mt-2 text-gray-700">
            Scanning repository...
          </p>

        </div>

      )}

    </div>

  );

}