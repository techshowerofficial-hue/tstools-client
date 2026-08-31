import { useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { jsPDF } from "jspdf";
import "./PDFCompressor.css";
import { Helmet } from "react-helmet-async";
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.mjs",
  import.meta.url
).toString();

function PDFCompressor() {
  const [file, setFile] = useState(null);
  const [compression, setCompression] = useState("medium");
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);
  const [loading, setLoading] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState("");

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      alert("Please select a PDF file.");
      return;
    }

    setFile(selectedFile);
    setOriginalSize(selectedFile.size);
    setCompressedSize(0);
    setDownloadUrl("");
  };

  const handleInput = (e) => {
    handleFile(e.target.files[0]);
    e.target.value = "";
  };

  const compressPDF = async () => {
    if (!file) return;

    setLoading(true);
    setDownloadUrl("");
    setCompressedSize(0);

    try {
      const arrayBuffer = await file.arrayBuffer();

      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
      }).promise;

      const firstPage = await pdf.getPage(1);
      const firstViewport = firstPage.getViewport({
        scale: 1,
      });

      const orientation =
        firstViewport.width > firstViewport.height
          ? "landscape"
          : "portrait";

      const outputPdf = new jsPDF({
        orientation,
        unit: "pt",
        format: [
          firstViewport.width,
          firstViewport.height,
        ],
        compress: true,
      });

      const settings = {
        low: {
          scale: 1,
          quality: 0.45,
        },
        medium: {
          scale: 1.5,
          quality: 0.6,
        },
        high: {
          scale: 2,
          quality: 0.75,
        },
      };

      const { scale, quality } =
        settings[compression];

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);

        const viewport = page.getViewport({
          scale,
        });

        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d", {
          alpha: false,
        });

        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);

        context.fillStyle = "#ffffff";
        context.fillRect(
          0,
          0,
          canvas.width,
          canvas.height
        );

        await page.render({
          canvasContext: context,
          viewport,
        }).promise;

        const imageData = canvas.toDataURL(
          "image/jpeg",
          quality
        );

        if (pageNumber > 1) {
          outputPdf.addPage([
            viewport.width,
            viewport.height,
          ]);
        } else {
          outputPdf.deletePage(1);

          outputPdf.addPage([
            viewport.width,
            viewport.height,
          ]);
        }

        outputPdf.addImage(
          imageData,
          "JPEG",
          0,
          0,
          viewport.width,
          viewport.height,
          undefined,
          "FAST"
        );
      }

      const blob = outputPdf.output("blob");

      setCompressedSize(blob.size);

      const url = URL.createObjectURL(blob);

      setDownloadUrl(url);
    } catch (error) {
      console.error(error);

      alert(
        "Unable to compress this PDF. The file may be encrypted, corrupted, or too large for browser processing."
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadPDF = () => {
    if (!downloadUrl) return;

    const link = document.createElement("a");

    link.href = downloadUrl;
    link.download = "TSTools-Compressed.pdf";

    link.click();
  };

  const resetTool = () => {
    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
    }

    setFile(null);
    setOriginalSize(0);
    setCompressedSize(0);
    setDownloadUrl("");
    setCompression("medium");
  };

  const formatSize = (bytes) => {
    if (!bytes) return "0 KB";

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getReduction = () => {
    if (!originalSize || !compressedSize) return 0;

    return Math.round(
      ((originalSize - compressedSize) /
        originalSize) *
        100
    );
  };

  return (
    <>
    <Helmet>
  <title>PDF Compressor Online | Reduce PDF Size - TSTools</title>

  <meta
    name="description"
    content="Compress PDF files online and reduce PDF size directly in your browser. Free PDF compressor by TSTools."
  />

  <meta
    name="keywords"
    content="pdf compressor, compress pdf, reduce pdf size, pdf compressor online, free pdf compressor"
  />
</Helmet>
    <main className="pdf-compressor-page">
      <div className="pdf-compressor-container">

        <div className="pdf-compressor-heading">
          <h1>PDF Compressor</h1>

          <p>
            Reduce PDF size directly in your browser.
          </p>
        </div>

        {!file && (
          <label className="pdf-compressor-upload">
            <div className="pdf-compressor-upload-content">
              <h3>Drop your PDF here</h3>

              <p>or</p>

              <span>Choose PDF</span>

              <small>
                Your file stays in your browser
              </small>
            </div>

            <input
              type="file"
              accept="application/pdf"
              onChange={handleInput}
            />
          </label>
        )}

        {file && (
          <section className="compressor-card">

            <div className="file-info">
              <div className="file-icon">
                PDF
              </div>

              <div>
                <strong>{file.name}</strong>

                <span>
                  Original size:{" "}
                  {formatSize(originalSize)}
                </span>
              </div>
            </div>

            <div className="compression-options">

              <h2>Compression Level</h2>

              <div className="compression-grid">

                <label
                  className={
                    compression === "low"
                      ? "compression-option active"
                      : "compression-option"
                  }
                >
                  <input
                    type="radio"
                    name="compression"
                    value="low"
                    checked={compression === "low"}
                    onChange={(e) =>
                      setCompression(e.target.value)
                    }
                  />

                  <strong>Maximum</strong>

                  <span>
                    Smallest file, lower quality
                  </span>
                </label>

                <label
                  className={
                    compression === "medium"
                      ? "compression-option active"
                      : "compression-option"
                  }
                >
                  <input
                    type="radio"
                    name="compression"
                    value="medium"
                    checked={compression === "medium"}
                    onChange={(e) =>
                      setCompression(e.target.value)
                    }
                  />

                  <strong>Recommended</strong>

                  <span>
                    Good balance of size and quality
                  </span>
                </label>

                <label
                  className={
                    compression === "high"
                      ? "compression-option active"
                      : "compression-option"
                  }
                >
                  <input
                    type="radio"
                    name="compression"
                    value="high"
                    checked={compression === "high"}
                    onChange={(e) =>
                      setCompression(e.target.value)
                    }
                  />

                  <strong>Quality</strong>

                  <span>
                    Better quality, larger file
                  </span>
                </label>

              </div>
            </div>

            <button
              className="compress-button"
              onClick={compressPDF}
              disabled={loading}
            >
              {loading
                ? "Compressing PDF..."
                : "Compress PDF"}
            </button>

            {compressedSize > 0 && (
              <div className="compression-result">

                <div className="size-box">
                  <span>Original</span>
                  <strong>
                    {formatSize(originalSize)}
                  </strong>
                </div>

                <div className="arrow">
                  →
                </div>

                <div className="size-box">
                  <span>Compressed</span>
                  <strong>
                    {formatSize(compressedSize)}
                  </strong>
                </div>

                <div className="reduction">
                  {getReduction() > 0
                    ? `${getReduction()}% smaller`
                    : "No size reduction"}
                </div>

              </div>
            )}

            <div className="action-buttons">

              {downloadUrl && (
                <button
                  className="download-button"
                  onClick={downloadPDF}
                >
                  Download PDF
                </button>
              )}

              <button
                className="reset-button"
                onClick={resetTool}
              >
                Choose Another PDF
              </button>

            </div>

            <p className="compression-note">
              Note: this browser-only compression
              rasterizes pages, so text in the resulting
              PDF may no longer be selectable.
            </p>

          </section>
        )}

      </div>
    </main>
    </>
  );
}

export default PDFCompressor;