import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import "./PDFMerger.css";
import { Helmet } from "react-helmet-async";
function PDFMerger() {
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleFiles = (selectedFiles) => {
    const pdfFiles = Array.from(selectedFiles).filter(
      (file) => file.type === "application/pdf"
    );

    if (pdfFiles.length === 0) {
      alert("Please select PDF files.");
      return;
    }

    setFiles((prev) => [...prev, ...pdfFiles]);
  };

  const handleInput = (e) => {
    handleFiles(e.target.files);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);

    handleFiles(e.dataTransfer.files);
  };

  const removeFile = (index) => {
    setFiles((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  const moveFile = (index, direction) => {
    setFiles((prev) => {
      const updated = [...prev];
      const newIndex = index + direction;

      if (
        newIndex < 0 ||
        newIndex >= updated.length
      ) {
        return updated;
      }

      [updated[index], updated[newIndex]] = [
        updated[newIndex],
        updated[index],
      ];

      return updated;
    });
  };

  const mergePDFs = async () => {
    if (files.length < 2) {
      alert("Please select at least 2 PDF files.");
      return;
    }

    setLoading(true);

    try {
      const mergedPdf = await PDFDocument.create();

      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer();

        const pdf = await PDFDocument.load(arrayBuffer);

        const pages = await mergedPdf.copyPages(
          pdf,
          pdf.getPageIndices()
        );

        pages.forEach((page) => {
          mergedPdf.addPage(page);
        });
      }

      const mergedBytes = await mergedPdf.save();

      const blob = new Blob(
        [mergedBytes],
        { type: "application/pdf" }
      );

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "TSTools-Merged.pdf";
      link.click();

      URL.revokeObjectURL(url);
    } catch (error) {
      console.error(error);
      alert(
        "Unable to merge these PDFs. Some PDFs may be encrypted or invalid."
      );
    } finally {
      setLoading(false);
    }
  };

  const clearAll = () => {
    setFiles([]);
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) {
      return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <>
<Helmet>
  <title>PDF Merger Online | Free PDF Merger - TSTools</title>

  <meta
    name="description"
    content="Merge multiple PDF files into one PDF online for free. Fast browser-based PDF merger with no upload required."
  />

  <meta
    name="keywords"
    content="pdf merger, merge pdf, combine pdf, pdf merger online, free pdf merger"
  />
</Helmet>
    <main className="pdf-merger-page">
      <div className="pdf-merger-container">

        <div className="pdf-merger-heading">
          <h1>PDF Merger</h1>

          <p>
            Merge multiple PDF files into one PDF.
          </p>
        </div>

        <label
          className={`pdf-upload ${
            dragActive ? "drag-active" : ""
          }`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => {
            setDragActive(false);
          }}
          onDrop={handleDrop}
        >
          <div className="pdf-upload-content">
            <h3>Drop PDF files here</h3>

            <p>or</p>

            <span>Choose PDF Files</span>

            <small>
              Select two or more PDF files
            </small>
          </div>

          <input
            type="file"
            accept="application/pdf"
            multiple
            onChange={handleInput}
          />
        </label>

        {files.length > 0 && (
          <section className="pdf-file-section">

            <div className="pdf-file-header">
              <h2>
                Selected Files ({files.length})
              </h2>

              <button onClick={clearAll}>
                Clear All
              </button>
            </div>

            <div className="pdf-file-list">
              {files.map((file, index) => (
                <div
                  className="pdf-file-item"
                  key={`${file.name}-${index}`}
                >
                  <div className="pdf-icon">
                    PDF
                  </div>

                  <div className="pdf-file-info">
                    <strong>{file.name}</strong>

                    <span>
                      {formatSize(file.size)}
                    </span>
                  </div>

                  <div className="pdf-file-actions">
                    <button
                      onClick={() =>
                        moveFile(index, -1)
                      }
                      disabled={index === 0}
                    >
                      ↑
                    </button>

                    <button
                      onClick={() =>
                        moveFile(index, 1)
                      }
                      disabled={
                        index === files.length - 1
                      }
                    >
                      ↓
                    </button>

                    <button
                      onClick={() =>
                        removeFile(index)
                      }
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              className="merge-pdf-button"
              onClick={mergePDFs}
              disabled={loading || files.length < 2}
            >
              {loading
                ? "Merging PDFs..."
                : "Merge PDFs"}
            </button>

          </section>
        )}

      </div>
    </main>
    </>
  );
}

export default PDFMerger;