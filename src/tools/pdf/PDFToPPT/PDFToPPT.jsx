import React, { useState } from "react";
import axios from "axios";
import "./PDFToPPT.css";

import { toolsApi } from "../../../api/toolsApi";
import DownloadFile from "../../../components/DownloadFile";

const PDFToPPT = () => {
  const [file, setFile] = useState(null);

  const [loading, setLoading] = useState(false);

  const [downloadUrl, setDownloadUrl] = useState("");

  const [downloadName, setDownloadName] = useState("");

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");


  /* =========================
     FILE SELECT
  ========================= */

  const handleFileChange = (e) => {
    const selectedFile =
      e.target.files?.[0];

    setError("");
    setSuccess("");
    setDownloadUrl("");
    setDownloadName("");

    if (!selectedFile) {
      setFile(null);
      return;
    }


    /* FILE TYPE */

    const extension =
      selectedFile.name
        .split(".")
        .pop()
        .toLowerCase();

    if (extension !== "pdf") {

      setError(
        "Only PDF files are supported."
      );

      setFile(null);

      return;
    }


    /* FILE SIZE */

    if (
      selectedFile.size >
      50 * 1024 * 1024
    ) {

      setError(
        "File size cannot exceed 50 MB."
      );

      setFile(null);

      return;
    }


    setFile(selectedFile);
  };


  /* =========================
     CONVERT PDF → PPT
  ========================= */

  const convertToPpt = async () => {

    if (!file) {

      setError(
        "Please select a PDF file first."
      );

      return;
    }


    try {

      setLoading(true);

      setError("");
      setSuccess("");
      setDownloadUrl("");
      setDownloadName("");


      /* FORM DATA */

      const formData =
        new FormData();

      formData.append(
        "file",
        file
      );


      /* API CALL */

      const response =
        await axios.post(
          toolsApi.pdfToPpt,
          formData,
          {
            headers: {
              "Content-Type":
                "multipart/form-data",
            },
          }
        );


      /* SUCCESS */

      if (
        response.data.success
      ) {

        const generatedFileName =
          response.data.file.fileName;


        /*
          Common backend download API
        */

        setDownloadUrl(
          toolsApi.download(
            generatedFileName
          )
        );


        /*
          Original filename

          Example:
          presentation.pdf

          ↓

          presentation-TS.pptx
        */

        const originalName =
          file.name.replace(
            /\.[^/.]+$/,
            ""
          );


        setDownloadName(
          `${originalName}-TS`
        );


        setSuccess(
          "PDF converted to PowerPoint successfully."
        );
      }


    } catch (err) {

      console.error(
        "PDF TO PPT ERROR:",
        err
      );

      setError(
        err.response?.data?.message ||
        "Failed to convert PDF to PowerPoint."
      );

    } finally {

      setLoading(false);

    }
  };


  /* =========================
     RESET
  ========================= */

  const resetFile = () => {

    setFile(null);

    setError("");

    setSuccess("");

    setDownloadUrl("");

    setDownloadName("");


    const input =
      document.getElementById(
        "pdf-ppt-file"
      );


    if (input) {
      input.value = "";
    }
  };


  /* =========================
     UI
  ========================= */

  return (

    <div className="pdf-ppt-page">

      <div className="pdf-ppt-card">


        {/* =========================
            HEADER
        ========================= */}

        <div className="pdf-ppt-header">

          <div className="ppt-icon">
            P
          </div>

          <div>

            <h2>
              PDF to PowerPoint
            </h2>

            <p>
              Convert your PDF into a
              PowerPoint presentation.
            </p>

          </div>

        </div>


        {/* =========================
            UPLOAD
        ========================= */}

        <label
          htmlFor="pdf-ppt-file"
          className="pdf-ppt-upload"
        >

          <div className="pdf-ppt-upload-icon">
            📄
          </div>

          <h3>

            {file
              ? file.name
              : "Choose PDF Document"}

          </h3>

          <p>
            Click to select a .PDF file
          </p>

          <span>
            Maximum file size: 50 MB
          </span>

        </label>


        <input
          id="pdf-ppt-file"
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          hidden
        />


        {/* =========================
            SELECTED FILE
        ========================= */}

        {file && (

          <div className="pdf-ppt-selected">

            <div className="pdf-ppt-file-left">

              <div className="pdf-ppt-file-icon">
                📄
              </div>

              <div>

                <strong>
                  {file.name}
                </strong>

                <small>

                  {(
                    file.size /
                    1024 /
                    1024
                  ).toFixed(2)}

                  {" "}MB

                </small>

              </div>

            </div>


            <button
              className="pdf-ppt-remove"
              onClick={resetFile}
              type="button"
            >

              ✕

            </button>

          </div>

        )}


        {/* =========================
            ERROR
        ========================= */}

        {error && (

          <div
            className="
              pdf-ppt-message
              pdf-ppt-error
            "
          >

            ❌ {error}

          </div>

        )}


        {/* =========================
            SUCCESS
        ========================= */}

        {success && (

          <div
            className="
              pdf-ppt-message
              pdf-ppt-success
            "
          >

            ✅ {success}

          </div>

        )}


        {/* =========================
            CONVERT
        ========================= */}

        <button
          className="pdf-ppt-convert"
          onClick={convertToPpt}
          disabled={
            !file ||
            loading
          }
          type="button"
        >

          {loading
            ? "⏳ Converting..."
            : "📊 Convert to PowerPoint"}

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
            extension=".pptx"
          />

        )}

      </div>

    </div>

  );
};

export default PDFToPPT;