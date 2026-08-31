import React, { useState } from "react";
import axios from "axios";
import "./WordToPDF.css";

const API_URL = "http://localhost:5000";

const WordToPdf = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];

    setError("");
    setSuccess("");
    setDownloadUrl("");

    if (!selectedFile) {
      setFile(null);
      return;
    }

    const extension = selectedFile.name
      .split(".")
      .pop()
      .toLowerCase();

    if (extension !== "docx" && extension !== "doc") {
      setError("Only DOC or DOCX files are supported.");
      setFile(null);
      return;
    }

    if (selectedFile.size > 50 * 1024 * 1024) {
      setError("File size cannot exceed 50 MB.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const convertToPdf = async () => {
    if (!file) {
      setError("Please select a Word file first.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");
      setDownloadUrl("");

      const formData = new FormData();

      formData.append("file", file);

      const response = await axios.post(
        `${API_URL}/api/tools/word-to-pdf`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        const url =
          `${API_URL}${response.data.file.downloadUrl}`;

        setDownloadUrl(url);

        setSuccess(
          "Word file converted to PDF successfully."
        );
      }
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.message ||
          "Failed to convert Word file."
      );
    } finally {
      setLoading(false);
    }
  };

  const resetFile = () => {
    setFile(null);
    setError("");
    setSuccess("");
    setDownloadUrl("");

    const input =
      document.getElementById("word-file");

    if (input) {
      input.value = "";
    }
  };

  return (
    <div className="word-pdf-page">

      <div className="word-pdf-card">

        {/* HEADER */}

        <div className="word-pdf-header">
          <div className="word-icon">
            W
          </div>

          <div>
            <h2>Word to PDF</h2>

            <p>
              Convert your Word document into PDF
              without changing the document layout.
            </p>
          </div>
        </div>


        {/* UPLOAD */}

        <label
          htmlFor="word-file"
          className="upload-box"
        >

          <div className="upload-icon">
            📄
          </div>

          <h3>
            {file
              ? file.name
              : "Choose Word Document"}
          </h3>

          <p>
            Click to select .DOC or .DOCX file
          </p>

          <span>
            Maximum file size: 50 MB
          </span>

        </label>

        <input
          id="word-file"
          type="file"
          accept=".doc,.docx"
          onChange={handleFileChange}
          hidden
        />


        {/* FILE INFO */}

        {file && (
          <div className="selected-file">

            <div className="file-left">

              <div className="file-icon">
                📄
              </div>

              <div>
                <strong>
                  {file.name}
                </strong>

                <small>
                  {(file.size / 1024 / 1024).toFixed(2)}
                  {" "}MB
                </small>
              </div>

            </div>

            <button
              className="remove-file"
              onClick={resetFile}
            >
              ✕
            </button>

          </div>
        )}


        {/* ERROR */}

        {error && (
          <div className="message error-message">
            ❌ {error}
          </div>
        )}


        {/* SUCCESS */}

        {success && (
          <div className="message success-message">
            ✅ {success}
          </div>
        )}


        {/* CONVERT */}

        <button
          className="convert-btn"
          onClick={convertToPdf}
          disabled={!file || loading}
        >

          {loading
            ? "⏳ Converting..."
            : "📄 Convert to PDF"}

        </button>


        {/* DOWNLOAD */}

        {downloadUrl && (
          <a
            href={downloadUrl}
            className="download-btn"
            target="_blank"
            rel="noopener noreferrer"
          >
            ⬇️ Download PDF
          </a>
        )}

      </div>

    </div>
  );
};

export default WordToPdf;