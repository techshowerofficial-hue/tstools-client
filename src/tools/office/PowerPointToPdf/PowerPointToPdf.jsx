import React, { useState } from "react";
import axios from "axios";
import "./PowerPointToPdf.css";

import { toolsApi } from "../../../api/toolsApi";
import DownloadFile from "../../../components/DownloadFile";


const PowerPointToPdf = () => {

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
      extension !== "ppt" &&
      extension !== "pptx"
    ) {

      setError(
        "Only PPT or PPTX files are supported."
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
     CONVERT PPT → PDF
  ========================= */

  const convertToPdf = async () => {

    if (!file) {

      setError(
        "Please select a PowerPoint file first."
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
          toolsApi.powerpointToPdf,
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

          Presentation.pptx
          ↓
          Presentation
        */

        const originalName =
          file.name.replace(
            /\.[^/.]+$/,
            ""
          );


        /*
          Default:

          Presentation-TS.pdf
        */

        setDownloadName(
          `${originalName}-TS.pdf`
        );


        setSuccess(
          "PowerPoint converted to PDF successfully."
        );
      }

    } catch (err) {

      console.error(
        "POWERPOINT TO PDF ERROR:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Failed to convert PowerPoint file."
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
        "powerpoint-file"
      );


    if (input) {

      input.value = "";

    }
  };


  /* =========================
     UI
  ========================= */

  return (

    <div className="ppt-pdf-page">

      <div className="ppt-pdf-card">


        {/* =====================
            HEADER
        ====================== */}

        <div className="ppt-pdf-header">

          <div className="ppt-icon">
            P
          </div>

          <div>

            <h2>
              PowerPoint to PDF
            </h2>

            <p>
              Convert your PowerPoint
              presentation into PDF
              without changing the layout.
            </p>

          </div>

        </div>


        {/* =====================
            UPLOAD
        ====================== */}

        <label
          htmlFor="powerpoint-file"
          className="ppt-upload-box"
        >

          <div className="ppt-upload-icon">
            📊
          </div>


          <h3>

            {file
              ? file.name
              : "Choose PowerPoint Presentation"}

          </h3>


          <p>
            Click to select .PPT or .PPTX file
          </p>


          <span>
            Maximum file size: 50 MB
          </span>

        </label>


        <input
          id="powerpoint-file"
          type="file"
          accept=".ppt,.pptx"
          onChange={handleFileChange}
          hidden
        />


        {/* =====================
            SELECTED FILE
        ====================== */}

        {file && (

          <div className="ppt-selected-file">

            <div className="ppt-file-left">

              <div className="ppt-file-icon">
                📊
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
              className="ppt-remove-file"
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

          <div className="ppt-message ppt-error">

            ❌ {error}

          </div>

        )}


        {/* =====================
            SUCCESS
        ====================== */}

        {success && (

          <div className="ppt-message ppt-success">

            ✅ {success}

          </div>

        )}


        {/* =====================
            CONVERT
        ====================== */}

        <button
          className="ppt-convert-btn"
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


export default PowerPointToPdf;