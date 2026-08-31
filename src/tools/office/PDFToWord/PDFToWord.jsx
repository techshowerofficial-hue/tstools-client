import React, { useState } from "react";
import axios from "axios";
import "./PdfToWord.css";

import { toolsApi } from "../../../api/toolsApi";
import DownloadFile from "../../../components/DownloadFile";


const PdfToWord = () => {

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
     CONVERT PDF → WORD
  ========================= */

  const convertToWord = async () => {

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
          toolsApi.pdfToWord,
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
          Common download API
        */

        setDownloadUrl(
          toolsApi.download(
            generatedFileName
          )
        );


        /*
          Original filename

          document.pdf
          ↓
          document
        */

        const originalName =
          file.name.replace(
            /\.[^/.]+$/,
            ""
          );


        /*
          Default:

          document-TS.docx
        */

        setDownloadName(
          `${originalName}-TS.docx`
        );


        setSuccess(
          "PDF converted to Word successfully."
        );
      }

    } catch (err) {

      console.error(
        "PDF TO WORD ERROR:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to convert PDF to Word."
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
        "pdf-word-file"
      );


    if (input) {

      input.value = "";

    }
  };


  /* =========================
     UI
  ========================= */

  return (

    <div className="pdf-word-page">

      <div className="pdf-word-card">


        {/* =====================
            HEADER
        ====================== */}

        <div className="pdf-word-header">

          <div className="pdf-icon">
            PDF
          </div>

          <div>

            <h2>
              PDF to Word
            </h2>

            <p>
              Convert your PDF into an
              editable Word document.
            </p>

          </div>

        </div>


        {/* =====================
            UPLOAD
        ====================== */}

        <label
          htmlFor="pdf-word-file"
          className="pdf-upload-box"
        >

          <div className="pdf-upload-icon">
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
          id="pdf-word-file"
          type="file"
          accept=".pdf,application/pdf"
          onChange={handleFileChange}
          hidden
        />


        {/* =====================
            SELECTED FILE
        ====================== */}

        {file && (

          <div className="pdf-selected-file">

            <div className="pdf-file-left">

              <div className="pdf-file-icon">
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
              className="pdf-remove-file"
              onClick={resetFile}
              type="button"
            >
              ✕
            </button>

          </div>

        )}


        {/* =====================
            ERROR
        ====================== */}

        {error && (

          <div className="pdf-message pdf-error">

            ❌ {error}

          </div>

        )}


        {/* =====================
            SUCCESS
        ====================== */}

        {success && (

          <div className="pdf-message pdf-success">

            ✅ {success}

          </div>

        )}


        {/* =====================
            CONVERT
        ====================== */}

        <button
          className="pdf-convert-btn"
          onClick={convertToWord}
          disabled={
            !file ||
            loading
          }
          type="button"
        >

          {loading
            ? "⏳ Converting..."
            : "📝 Convert to Word"}

        </button>


        {/* =====================
            COMMON DOWNLOAD
        ====================== */}

        {downloadUrl && (

          <DownloadFile

            downloadUrl={
              downloadUrl
            }

            defaultName={
              downloadName
            }

            extension=".docx"

          />

        )}

      </div>

    </div>

  );
};


export default PdfToWord;