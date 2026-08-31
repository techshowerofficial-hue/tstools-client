import { useEffect, useState } from "react";
import "./ImageCompressor.css";

import DownloadFile from "../../../components/DownloadFile";

import { Helmet } from "react-helmet-async";


function ImageCompressor() {

  const [file, setFile] =
    useState(null);

  const [preview, setPreview] =
    useState("");

  const [quality, setQuality] =
    useState(70);

  const [compressedUrl, setCompressedUrl] =
    useState("");

  const [compressedSize, setCompressedSize] =
    useState(0);

  const [dragActive, setDragActive] =
    useState(false);


  /* =========================
     FILE
  ========================= */

  const handleFile = (
    selectedFile
  ) => {

    if (!selectedFile) return;


    if (
      !selectedFile.type.startsWith(
        "image/"
      )
    ) {

      alert(
        "Please select an image file."
      );

      return;
    }


    const previewUrl =
      URL.createObjectURL(
        selectedFile
      );


    setFile(
      selectedFile
    );

    setPreview(
      previewUrl
    );

    setCompressedUrl("");

    setCompressedSize(0);
  };


  /* =========================
     INPUT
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


    const droppedFile =
      e.dataTransfer.files[0];


    handleFile(
      droppedFile
    );
  };


  /* =========================
     COMPRESS
  ========================= */

  const compressImage = () => {

    if (!file) return;


    const image =
      new Image();


    image.onload = () => {

      const canvas =
        document.createElement(
          "canvas"
        );


      const ctx =
        canvas.getContext(
          "2d"
        );


      canvas.width =
        image.width;

      canvas.height =
        image.height;


      ctx.drawImage(
        image,
        0,
        0
      );


      canvas.toBlob(

        (blob) => {

          if (!blob) return;


          const url =
            URL.createObjectURL(
              blob
            );


          setCompressedUrl(
            url
          );

          setCompressedSize(
            blob.size
          );
        },

        "image/jpeg",

        quality / 100
      );
    };


    image.src =
      URL.createObjectURL(
        file
      );
  };


  /* =========================
     RESET
  ========================= */

  const resetTool = () => {

    if (preview) {

      URL.revokeObjectURL(
        preview
      );
    }


    if (compressedUrl) {

      URL.revokeObjectURL(
        compressedUrl
      );
    }


    setFile(null);

    setPreview("");

    setCompressedUrl("");

    setCompressedSize(0);

    setQuality(70);
  };


  /* =========================
     SIZE
  ========================= */

  const formatSize = (
    bytes
  ) => {

    if (!bytes)
      return "0 KB";


    if (
      bytes <
      1024 * 1024
    ) {

      return (
        `${(
          bytes / 1024
        ).toFixed(1)} KB`
      );
    }


    return (
      `${(
        bytes /
        (1024 * 1024)
      ).toFixed(2)} MB`
    );
  };


  /* =========================
     CLEANUP
  ========================= */

  useEffect(() => {

    return () => {

      if (preview) {

        URL.revokeObjectURL(
          preview
        );
      }


      if (compressedUrl) {

        URL.revokeObjectURL(
          compressedUrl
        );
      }

    };

  }, []);


  /* =========================
     UI
  ========================= */

  return (

    <>

      <Helmet>

        <title>
          Image Compressor Online | Reduce Image Size - TSTools
        </title>

        <meta
          name="description"
          content="Compress JPG, PNG and WebP images online and reduce image file size while maintaining good quality."
        />

        <meta
          name="keywords"
          content="image compressor, compress image, reduce image size, jpg compressor, png compressor, webp compressor"
        />

      </Helmet>


      <main className="image-compressor-page">

        <div className="image-compressor-container">


          {/* =====================
              HEADING
          ====================== */}

          <div className="tool-heading">

            <h1>
              Image Compressor
            </h1>

            <p>
              Compress your images quickly
              without uploading them to a server.
            </p>

          </div>


          {/* =====================
              UPLOAD
          ====================== */}

          {!file && (

            <label
              className={`upload-box ${
                dragActive
                  ? "drag-active"
                  : ""
              }`}

              onDragOver={(e) => {

                e.preventDefault();

                setDragActive(true);

              }}

              onDragLeave={() =>
                setDragActive(false)
              }

              onDrop={handleDrop}
            >

              <div className="upload-content">

                <h3>
                  Drop your image here
                </h3>

                <p>
                  or
                </p>

                <span className="choose-button">
                  Choose Image
                </span>

                <small>
                  JPG, JPEG, PNG, WEBP
                </small>

              </div>


              <input
                type="file"
                accept="image/*"
                onChange={handleInput}
              />

            </label>

          )}


          {/* =====================
              EDITOR
          ====================== */}

          {file && (

            <section className="editor">


              {/* PREVIEW */}

              <div className="preview-area">


                {/* ORIGINAL */}

                <div className="preview-card">

                  <h3>
                    Original
                  </h3>

                  <img
                    src={preview}
                    alt="Original preview"
                  />

                  <p>
                    {formatSize(
                      file.size
                    )}
                  </p>

                </div>


                {/* COMPRESSED */}

                {compressedUrl && (

                  <div className="preview-card">

                    <h3>
                      Compressed
                    </h3>

                    <img
                      src={
                        compressedUrl
                      }
                      alt="Compressed preview"
                    />

                    <p>
                      {formatSize(
                        compressedSize
                      )}
                    </p>

                  </div>

                )}

              </div>


              {/* CONTROLS */}

              <div className="controls">


                <div className="quality-control">

                  <div className="quality-header">

                    <label>
                      Quality
                    </label>

                    <span>
                      {quality}%
                    </span>

                  </div>


                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={quality}
                    onChange={(e) =>
                      setQuality(
                        Number(
                          e.target.value
                        )
                      )
                    }
                  />

                </div>


                {/* ACTIONS */}

                <div className="action-buttons">


                  <button
                    className="compress-button"
                    onClick={
                      compressImage
                    }
                    type="button"
                  >
                    Compress Image
                  </button>


                  <button
                    className="reset-button"
                    onClick={
                      resetTool
                    }
                    type="button"
                  >
                    Reset
                  </button>

                </div>


                {/* COMMON DOWNLOAD */}

                {compressedUrl && (

                  <DownloadFile

                    downloadUrl={
                      compressedUrl
                    }

                    defaultName={
                      `${file.name.replace(
                        /\.[^/.]+$/,
                        ""
                      )}-TS.jpg`
                    }

                    extension=".jpg"

                  />

                )}

              </div>

            </section>

          )}

        </div>

      </main>

    </>

  );
}


export default ImageCompressor;