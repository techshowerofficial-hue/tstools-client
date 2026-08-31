import { useState } from "react";

function BackendTest() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");

  const uploadFile = async () => {
    if (!file) {
      setMessage("Please select a file.");
      return;
    }

    const formData = new FormData();

    formData.append("file", file);

    try {
      setMessage("Uploading...");

      const response = await fetch(
        "http://localhost:5000/api/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Upload failed"
        );
      }

      console.log(data);

      setMessage(
        `Uploaded successfully: ${data.file.originalName}`
      );

    } catch (error) {
      console.error(error);

      setMessage(
        error.message || "Upload failed."
      );
    }
  };

  return (
    <div style={{ padding: "40px" }}>
      <h1>Backend Upload Test</h1>

      <input
        type="file"
        onChange={(e) =>
          setFile(e.target.files[0])
        }
      />

      <br />
      <br />

      <button onClick={uploadFile}>
        Upload File
      </button>

      <p>{message}</p>
    </div>
  );
}

export default BackendTest;