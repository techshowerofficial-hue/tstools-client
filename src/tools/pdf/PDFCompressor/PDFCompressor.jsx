import { useEffect, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { jsPDF } from "jspdf";
import "./PDFCompressor.css";
import { Helmet } from "react-helmet-async";

import DownloadFile from "../../../components/DownloadFile";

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

  const [downloadName, setDownloadName] = useState("");


  /* =========================
     FILE
  ========================= */

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      alert("Please select a PDF file.");
      return;
    }

    if (downloadUrl) {
      URL.revokeObjectURL(downloadUrl);
    }

    setFile(selectedFile);
    setOriginalSize(selectedFile.size);
    setCompressedSize(0);

    setDownloadUrl("");
    setDownloadName("");
  };


  /* =========================
     INPUT
  ========================= */

  const handleInput = (e) => {
    handleFile(e.target.files[0]);

    e.target.value = "";
  };


  /* =========================
     COMPRESS
  ========================= */

  const compressPDF = async () => {
    if (!file) return;

    setLoading(true);

    setDownloadUrl("");
    setCompressedSize(0);

    try {
      const arrayBuffer =
        await file.arrayBuffer();


      /* =========================
         LOAD PDF
      ========================= */

      const pdf =
        await pdfjsLib.getDocument({
          data: new Uint8Array(
            arrayBuffer
          ),
        }).promise;


      /* =========================
         FIRST PAGE
      ========================= */

      const firstPage =
        await pdf.getPage(1);

      const firstViewport =
        firstPage.getViewport({
          scale: 1,
        });


      const orientation =
        firstViewport.width >
        firstViewport.height
          ? "landscape"
          : "portrait";


      /* =========================
         OUTPUT PDF
      ========================= */

      const outputPdf =
        new jsPDF({
          orientation,
          unit: "pt",
          format: [
            firstViewport.width,
            firstViewport.height,
          ],
          compress: true,
        });


      /* =========================
         COMPRESSION SETTINGS
      ========================= */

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


      const {
        scale,
        quality,
      } = settings[compression];


      /* =========================
         PROCESS PAGES
      ========================= */

      for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
      ) {
        const page =
          await pdf.getPage(
            pageNumber
          );


        const viewport =
          page.getViewport({
            scale,
          });


        const canvas =
          document.createElement(
            "canvas"
          );


        const context =
          canvas.getContext(
            "2d",
            {
              alpha: false,
            }
          );


        canvas.width =
          Math.ceil(
            viewport.width
          );

        canvas.height =
          Math.ceil(
            viewport.height
          );


        /* WHITE BACKGROUND */

        context.fillStyle =
          "#ffffff";

        context.fillRect(
          0,
          0,
          canvas.width,
          canvas.height
        );


        /* RENDER PAGE */

        await page.render({
          canvasContext:
            context,
          viewport,
        }).promise;


        /* JPEG */

        const imageData =
          canvas.toDataURL(
            "image/jpeg",
            quality
          );


        /* ADD PAGE */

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


        /* ADD IMAGE */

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


      /* =========================
         CREATE BLOB
      ========================= */

      const blob =
        outputPdf.output(
          "blob"
        );


      setCompressedSize(
        blob.size
      );


      /* =========================
         CREATE DOWNLOAD URL
      ========================= */

      const url =
        URL.createObjectURL(
          blob
        );


      setDownloadUrl(url);


      /* =========================
         DEFAULT NAME
      ========================= */

      const originalName =
        file.name.replace(
          /\.[^/.]+$/,
          ""
        );


      setDownloadName(
        `${originalName}-TS`
      );

    } catch (error) {
      console.error(
        "PDF COMPRESSION ERROR:",
        error
      );

      alert(
        "Unable to compress this PDF. The file may be encrypted, corrupted, or too large for browser processing."
      );
    } finally {
      setLoading(false);
    }
  };


  /* =========================
     RESET
  ========================= */

  const resetTool = () => {
    if (downloadUrl) {
      URL.revokeObjectURL(
        downloadUrl
      );
    }

    setFile(null);

    setOriginalSize(0);

    setCompressedSize(0);

    setDownloadUrl("");

    setDownloadName("");

    setCompression("medium");
  };


  /* =========================
     SIZE
  ========================= */

  const formatSize = (bytes) => {
    if (!bytes) {
      return "0 KB";
    }

    if (
      bytes <
      1024 * 1024
    ) {
      return `${(
        bytes / 1024
      ).toFixed(1)} KB`;
    }

    return `${(
      bytes /
      (1024 * 1024)
    ).toFixed(2)} MB`;
  };


  /* =========================
     REDUCTION
  ========================= */

  const getReduction = () => {
    if (
      !originalSize ||
      !compressedSize
    ) {
      return 0;
    }

    return Math.round(
      (
        (
          originalSize -
          compressedSize
        ) /
        originalSize
      ) *
        100
    );
  };


  /* =========================
     CLEANUP
  ========================= */

  useEffect(() => {
    return () => {
      if (downloadUrl) {
        URL.revokeObjectURL(
          downloadUrl
        );
      }
    };
  }, [downloadUrl]);


  return (
    <>
      <Helmet>

        <title>
          PDF Compressor Online | Reduce PDF Size - TSTools
        </title>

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


          {/* =========================
              HEADING
          ========================= */}

          <div className="pdf-compressor-heading">

            <h1>
              PDF Compressor
            </h1>

            <p>
              Reduce PDF size directly
              in your browser.
            </p>

          </div>


          {/* =========================
              UPLOAD
          ========================= */}

          {!file && (

            <label className="pdf-compressor-upload">

              <div className="pdf-compressor-upload-content">

                <h3>
                  Drop your PDF here
                </h3>

                <p>
                  or
                </p>

                <span>
                  Choose PDF
                </span>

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


          {/* =========================
              EDITOR
          ========================= */}

          {file && (

            <section className="compressor-card">


              {/* FILE INFO */}

              <div className="file-info">

                <div className="file-icon">
                  PDF
                </div>


                <div>

                  <strong>
                    {file.name}
                  </strong>

                  <span>
                    Original size:{" "}
                    {formatSize(
                      originalSize
                    )}
                  </span>

                </div>

              </div>


              {/* =========================
                  COMPRESSION OPTIONS
              ========================= */}

              <div className="compression-options">

                <h2>
                  Compression Level
                </h2>


                <div className="compression-grid">


                  {/* LOW */}

                  <label
                    className={
                      compression ===
                      "low"
                        ? "compression-option active"
                        : "compression-option"
                    }
                  >

                    <input
                      type="radio"
                      name="compression"
                      value="low"
                      checked={
                        compression ===
                        "low"
                      }
                      onChange={(e) =>
                        setCompression(
                          e.target.value
                        )
                      }
                    />

                    <strong>
                      Maximum
                    </strong>

                    <span>
                      Smallest file,
                      lower quality
                    </span>

                  </label>


                  {/* MEDIUM */}

                  <label
                    className={
                      compression ===
                      "medium"
                        ? "compression-option active"
                        : "compression-option"
                    }
                  >

                    <input
                      type="radio"
                      name="compression"
                      value="medium"
                      checked={
                        compression ===
                        "medium"
                      }
                      onChange={(e) =>
                        setCompression(
                          e.target.value
                        )
                      }
                    />

                    <strong>
                      Recommended
                    </strong>

                    <span>
                      Good balance
                      of size and quality
                    </span>

                  </label>


                  {/* HIGH */}

                  <label
                    className={
                      compression ===
                      "high"
                        ? "compression-option active"
                        : "compression-option"
                    }
                  >

                    <input
                      type="radio"
                      name="compression"
                      value="high"
                      checked={
                        compression ===
                        "high"
                      }
                      onChange={(e) =>
                        setCompression(
                          e.target.value
                        )
                      }
                    />

                    <strong>
                      Quality
                    </strong>

                    <span>
                      Better quality,
                      larger file
                    </span>

                  </label>

                </div>

              </div>


              {/* =========================
                  COMPRESS BUTTON
              ========================= */}

              <button
                className="compress-button"
                onClick={compressPDF}
                disabled={loading}
                type="button"
              >

                {loading
                  ? "Compressing PDF..."
                  : "Compress PDF"}

              </button>


              {/* =========================
                  RESULT
              ========================= */}

              {compressedSize > 0 && (

                <div className="compression-result">


                  <div className="size-box">

                    <span>
                      Original
                    </span>

                    <strong>
                      {formatSize(
                        originalSize
                      )}
                    </strong>

                  </div>


                  <div className="arrow">
                    →
                  </div>


                  <div className="size-box">

                    <span>
                      Compressed
                    </span>

                    <strong>
                      {formatSize(
                        compressedSize
                      )}
                    </strong>

                  </div>


                  <div className="reduction">

                    {getReduction() > 0
                      ? `${getReduction()}% smaller`
                      : "No size reduction"}

                  </div>

                </div>

              )}


              {/* =========================
                  COMMON DOWNLOAD
              ========================= */}

              {downloadUrl && (

                <DownloadFile
                  downloadUrl={
                    downloadUrl
                  }
                  defaultName={
                    downloadName
                  }
                  extension=".pdf"
                />

              )}


              {/* =========================
                  RESET
              ========================= */}

              <div className="action-buttons">

                <button
                  className="reset-button"
                  onClick={resetTool}
                  type="button"
                >
                  Choose Another PDF
                </button>

              </div>


              {/* NOTE */}

              <p className="compression-note">

                Note: this browser-only
                compression rasterizes
                pages, so text in the
                resulting PDF may no longer
                be selectable.

              </p>

            </section>

          )}

        </div>

      </main>
    </>
  );
}

export default PDFCompressor;