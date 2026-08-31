import { useEffect, useState } from "react";
import { PDFDocument } from "pdf-lib";
import "./PDFSplitter.css";
import { Helmet } from "react-helmet-async";

import DownloadFile from "../../../components/DownloadFile";

function PDFSplitter() {
  const [file, setFile] = useState(null);
  const [totalPages, setTotalPages] = useState(0);
  const [pageInput, setPageInput] = useState("");
  const [selectedPages, setSelectedPages] = useState([]);
  const [loading, setLoading] = useState(false);

  const [downloadUrl, setDownloadUrl] = useState("");
  const [downloadName, setDownloadName] = useState("");

  const [dragActive, setDragActive] = useState(false);


  /* =========================
     HANDLE FILE
  ========================= */

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return;

    if (
      selectedFile.type !==
      "application/pdf"
    ) {
      alert("Please select a PDF file.");
      return;
    }

    try {
      const bytes =
        await selectedFile.arrayBuffer();

      const pdf =
        await PDFDocument.load(bytes);

      setFile(selectedFile);

      setTotalPages(
        pdf.getPageCount()
      );

      setSelectedPages([]);
      setPageInput("");

      /* Clear previous download */

      if (downloadUrl) {
        URL.revokeObjectURL(
          downloadUrl
        );
      }

      setDownloadUrl("");
      setDownloadName("");

    } catch (error) {

      console.error(error);

      alert(
        "Unable to read this PDF."
      );
    }
  };


  /* =========================
     FILE INPUT
  ========================= */

  const handleInput = (e) => {

    handleFile(
      e.target.files[0]
    );

    e.target.value = "";
  };


  /* =========================
     DROP
  ========================= */

  const handleDrop = (e) => {

    e.preventDefault();

    setDragActive(false);

    handleFile(
      e.dataTransfer.files[0]
    );
  };


  /* =========================
     PARSE PAGES
  ========================= */

  const parsePages = () => {

    if (!pageInput.trim()) {

      alert(
        "Enter page numbers or ranges."
      );

      return;
    }

    const pages = new Set();

    const parts =
      pageInput.split(",");


    for (const part of parts) {

      const value =
        part.trim();


      /* =========================
         RANGE
      ========================= */

      if (value.includes("-")) {

        const [
          startText,
          endText,
        ] = value
          .split("-")
          .map(
            (item) =>
              item.trim()
          );


        const start =
          Number(startText);

        const end =
          Number(endText);


        if (
          !Number.isInteger(
            start
          ) ||
          !Number.isInteger(
            end
          ) ||
          start < 1 ||
          end > totalPages ||
          start > end
        ) {

          alert(
            `Invalid range: ${value}`
          );

          return;
        }


        for (
          let page = start;
          page <= end;
          page++
        ) {

          pages.add(page);
        }


      } else {

        /* =========================
           SINGLE PAGE
        ========================= */

        const page =
          Number(value);


        if (
          !Number.isInteger(
            page
          ) ||
          page < 1 ||
          page > totalPages
        ) {

          alert(
            `Invalid page number: ${value}`
          );

          return;
        }


        pages.add(page);
      }
    }


    const sortedPages =
      [...pages].sort(
        (a, b) => a - b
      );


    setSelectedPages(
      sortedPages
    );
  };


  /* =========================
     SPLIT PDF
  ========================= */

  const splitPDF = async () => {

    if (!file) return;


    if (
      selectedPages.length === 0
    ) {

      alert(
        "Select pages first."
      );

      return;
    }


    setLoading(true);


    try {

      const bytes =
        await file.arrayBuffer();


      const sourcePdf =
        await PDFDocument.load(
          bytes
        );


      const outputPdf =
        await PDFDocument.create();


      /* =========================
         PAGE INDEXES
      ========================= */

      const pageIndexes =
        selectedPages.map(
          (page) => page - 1
        );


      /* =========================
         COPY PAGES
      ========================= */

      const copiedPages =
        await outputPdf.copyPages(
          sourcePdf,
          pageIndexes
        );


      copiedPages.forEach(
        (page) => {

          outputPdf.addPage(
            page
          );

        }
      );


      /* =========================
         SAVE PDF
      ========================= */

      const outputBytes =
        await outputPdf.save();


      const blob =
        new Blob(
          [outputBytes],
          {
            type:
              "application/pdf",
          }
        );


      /* =========================
         BLOB URL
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

      console.error(error);

      alert(
        "Unable to split this PDF. It may be encrypted or corrupted."
      );

    } finally {

      setLoading(false);
    }
  };


  /* =========================
     SELECT ALL
  ========================= */

  const selectAllPages = () => {

    const pages =
      Array.from(
        {
          length:
            totalPages,
        },
        (_, index) =>
          index + 1
      );


    setSelectedPages(
      pages
    );


    setPageInput(
      totalPages > 0
        ? `1-${totalPages}`
        : ""
    );
  };


  /* =========================
     CLEAR SELECTION
  ========================= */

  const clearSelection = () => {

    setSelectedPages([]);

    setPageInput("");
  };


  /* =========================
     RESET
  ========================= */

  const resetTool = () => {

    setFile(null);

    setTotalPages(0);

    setPageInput("");

    setSelectedPages([]);

    if (downloadUrl) {

      URL.revokeObjectURL(
        downloadUrl
      );
    }

    setDownloadUrl("");

    setDownloadName("");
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
          PDF Splitter Online | Extract PDF Pages - TSTools
        </title>

        <meta
          name="description"
          content="Split PDF files and extract selected pages into a new PDF online. Free PDF splitter by TSTools."
        />

        <meta
          name="keywords"
          content="pdf splitter, split pdf, extract pdf pages, pdf split online, free pdf splitter"
        />

      </Helmet>


      <main className="pdf-splitter-page">

        <div className="pdf-splitter-container">


          {/* =========================
              HEADING
          ========================= */}

          <div className="pdf-splitter-heading">

            <h1>
              PDF Splitter
            </h1>

            <p>
              Extract selected pages from
              a PDF into a new file.
            </p>

          </div>


          {/* =========================
              UPLOAD
          ========================= */}

          {!file && (

            <label
              className={`splitter-upload ${
                dragActive
                  ? "drag-active"
                  : ""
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

              <div className="splitter-upload-content">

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
                  PDF files only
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
              FILE EDITOR
          ========================= */}

          {file && (

            <section className="splitter-card">


              {/* =========================
                  FILE INFO
              ========================= */}

              <div className="splitter-file">

                <div className="splitter-file-icon">
                  PDF
                </div>


                <div className="splitter-file-info">

                  <strong>
                    {file.name}
                  </strong>

                  <span>

                    {totalPages}{" "}

                    {totalPages === 1
                      ? "page"
                      : "pages"}

                  </span>

                </div>


                <button
                  className="change-file"
                  onClick={
                    resetTool
                  }
                  type="button"
                >

                  Change

                </button>

              </div>


              {/* =========================
                  PAGE SELECTION
              ========================= */}

              <div className="page-selection">

                <h2>
                  Select Pages
                </h2>

                <p>
                  Enter page numbers
                  or ranges.
                </p>


                <input
                  type="text"
                  value={pageInput}
                  onChange={(e) =>
                    setPageInput(
                      e.target.value
                    )
                  }
                  placeholder="Example: 1, 3, 5-8"
                />


                <div className="selection-buttons">

                  <button
                    onClick={
                      parsePages
                    }
                    type="button"
                  >

                    Select Pages

                  </button>


                  <button
                    onClick={
                      selectAllPages
                    }
                    type="button"
                  >

                    Select All

                  </button>


                  <button
                    onClick={
                      clearSelection
                    }
                    type="button"
                  >

                    Clear

                  </button>

                </div>

              </div>


              {/* =========================
                  SELECTED PAGES
              ========================= */}

              {selectedPages.length >
                0 && (

                <div className="selected-pages">

                  <h3>

                    Selected Pages

                    <span>
                      {
                        selectedPages.length
                      }
                    </span>

                  </h3>


                  <div className="page-list">

                    {selectedPages.map(
                      (page) => (

                        <div
                          className="page-chip"
                          key={page}
                        >

                          Page {page}

                        </div>

                      )
                    )}

                  </div>

                </div>

              )}


              {/* =========================
                  CREATE PDF
              ========================= */}

              <button
                className="split-button"
                onClick={
                  splitPDF
                }
                disabled={
                  loading ||
                  selectedPages.length ===
                    0
                }
                type="button"
              >

                {loading
                  ? "Creating PDF..."
                  : "Create New PDF"}

              </button>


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

            </section>

          )}

        </div>

      </main>

    </>
  );
}

export default PDFSplitter;