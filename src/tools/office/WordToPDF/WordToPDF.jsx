import React, { useState } from "react";
import axios from "axios";
import "./WordToPDF.css";

import { toolsApi } from "../../../api/toolsApi";
import DownloadFile from "../../../components/DownloadFile";


const WordToPdf = () => {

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


    if (
      extension !== "docx" &&
      extension !== "doc"
    ) {

      setError(
        "Only DOC or DOCX files are supported."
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
     CONVERT WORD → PDF
  ========================= */

  const convertToPdf = async () => {

    if (!file) {

      setError(
        "Please select a Word file first."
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
          toolsApi.wordToPdf,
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
          Backend temporary
          download URL
        */

        setDownloadUrl(
          toolsApi.download(
            generatedFileName
          )
        );


        /*
          Original filename

          TechShower.docx
          ↓
          TechShower
        */

        const originalName =
          file.name.replace(
            /\.[^/.]+$/,
            ""
          );


        /*
          Default filename

          TechShower-TS.pdf
        */

        setDownloadName(
          `${originalName}-TS.pdf`
        );


        setSuccess(
          "Word file converted to PDF successfully."
        );
      }

    } catch (err) {

      console.error(
        "WORD TO PDF ERROR:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to convert Word file."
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
        "word-file"
      );


    if (input) {

      input.value = "";

    }
  };


  /* =========================
     UI
  ========================= */

  return (

    <div className="word-pdf-page">

      <div className="word-pdf-card">


        {/* =====================
            HEADER
        ====================== */}

        <div className="word-pdf-header">

          <div className="word-icon">
            W
          </div>

          <div>

            <h2>
              Word to PDF
            </h2>

            <p>
              Convert your Word document
              into PDF without changing
              the document layout.
            </p>

          </div>

        </div>


        {/* =====================
            UPLOAD
        ====================== */}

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


        {/* =====================
            SELECTED FILE
        ====================== */}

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
              className="remove-file"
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

          <div className="message error-message">

            ❌ {error}

          </div>

        )}


        {/* =====================
            SUCCESS
        ====================== */}

        {success && (

          <div className="message success-message">

            ✅ {success}

          </div>

        )}


        {/* =====================
            CONVERT
        ====================== */}

        <button
          className="convert-btn"
          onClick={convertToPdf}
          disabled={
            !file ||
            loading
          }
          type="button"
        >

          {loading
            ? "⏳ Converting..."
            : "📄 Convert to PDF"}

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

            extension=".pdf"

          />

        )}

      </div>

    </div>

  );
};

export default WordToPdf;