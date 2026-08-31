import { useEffect, useState } from "react";
import "./ImageResizer.css";

import DownloadFile from "../../../components/DownloadFile";

function ImageResizer() {
  const [file, setFile] = useState(null);

  const [preview, setPreview] =
    useState("");

  const [width, setWidth] =
    useState(0);

  const [height, setHeight] =
    useState(0);

  const [originalWidth, setOriginalWidth] =
    useState(0);

  const [originalHeight, setOriginalHeight] =
    useState(0);

  const [lockRatio, setLockRatio] =
    useState(true);

  const [outputFormat, setOutputFormat] =
    useState("image/jpeg");

  const [outputUrl, setOutputUrl] =
    useState("");

  const [dragActive, setDragActive] =
    useState(false);


  /* =========================
     FILE
  ========================= */

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      alert("Please select a valid image.");
      return;
    }

    const url =
      URL.createObjectURL(selectedFile);

    const image =
      new Image();

    image.onload = () => {
      setFile(selectedFile);

      setPreview(url);

      setWidth(image.width);

      setHeight(image.height);

      setOriginalWidth(image.width);

      setOriginalHeight(image.height);

      setOutputUrl("");
    };

    image.src = url;
  };


  /* =========================
     INPUT
  ========================= */

  const handleInput = (e) => {
    handleFile(e.target.files[0]);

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
     WIDTH
  ========================= */

  const handleWidthChange = (
    value
  ) => {
    const newWidth =
      Number(value);

    setWidth(newWidth);

    if (
      lockRatio &&
      originalWidth > 0
    ) {
      const newHeight =
        Math.round(
          (newWidth /
            originalWidth) *
            originalHeight
        );

      setHeight(newHeight);
    }
  };


  /* =========================
     HEIGHT
  ========================= */

  const handleHeightChange = (
    value
  ) => {
    const newHeight =
      Number(value);

    setHeight(newHeight);

    if (
      lockRatio &&
      originalHeight > 0
    ) {
      const newWidth =
        Math.round(
          (newHeight /
            originalHeight) *
            originalWidth
        );

      setWidth(newWidth);
    }
  };


  /* =========================
     RESIZE
  ========================= */

  const resizeImage = () => {
    if (
      !file ||
      !width ||
      !height
    ) {
      return;
    }

    const image =
      new Image();

    image.onload = () => {

      const canvas =
        document.createElement(
          "canvas"
        );

      const context =
        canvas.getContext(
          "2d"
        );


      canvas.width =
        width;

      canvas.height =
        height;


      context.drawImage(
        image,
        0,
        0,
        width,
        height
      );


      canvas.toBlob(
        (blob) => {

          if (!blob) return;


          /*
            Old output URL cleanup
          */

          if (outputUrl) {
            URL.revokeObjectURL(
              outputUrl
            );
          }


          const url =
            URL.createObjectURL(
              blob
            );


          setOutputUrl(
            url
          );

        },
        outputFormat,
        0.9
      );
    };


    image.src =
      preview;
  };


  /* =========================
     EXTENSION
  ========================= */

  const getExtension = () => {

    if (
      outputFormat ===
      "image/png"
    ) {
      return ".png";
    }

    if (
      outputFormat ===
      "image/webp"
    ) {
      return ".webp";
    }

    return ".jpg";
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

    if (outputUrl) {
      URL.revokeObjectURL(
        outputUrl
      );
    }


    setFile(null);

    setPreview("");

    setWidth(0);

    setHeight(0);

    setOriginalWidth(0);

    setOriginalHeight(0);

    setOutputUrl("");

    setLockRatio(true);

    setOutputFormat(
      "image/jpeg"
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

      if (outputUrl) {
        URL.revokeObjectURL(
          outputUrl
        );
      }

    };
  }, []);


  /* =========================
     DEFAULT NAME
  ========================= */

  const getDefaultName = () => {

    if (!file) {
      return "resized-image-TS";
    }

    const originalName =
      file.name.replace(
        /\.[^/.]+$/,
        ""
      );

    return (
      `${originalName}-TS`
    );
  };


  /* =========================
     UI
  ========================= */

  return (
    <main className="image-resizer-page">

      <div className="image-resizer-container">


        {/* =====================
            HEADING
        ====================== */}

        <div className="resizer-heading">

          <h1>
            Image Resizer
          </h1>

          <p>
            Resize your images to any
            width and height.
          </p>

        </div>


        {/* =====================
            UPLOAD
        ====================== */}

        {!file && (

          <label
            className={`resizer-upload ${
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

            <div className="resizer-upload-content">

              <h3>
                Drop your image here
              </h3>

              <p>
                or
              </p>

              <span>
                Choose Image
              </span>

              <small>
                JPG, PNG, WEBP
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

          <section className="resizer-editor">


            {/* =================
                PREVIEW
            ================== */}

            <div className="resizer-preview">

              <h3>
                Preview
              </h3>


              <div className="preview-wrapper">

                <img
                  src={
                    outputUrl ||
                    preview
                  }
                  alt="Preview"
                />

              </div>


              <p>
                Original:{" "}
                {originalWidth}
                {" × "}
                {originalHeight}
                px
              </p>

            </div>


            {/* =================
                CONTROLS
            ================== */}

            <div className="resizer-controls">


              {/* DIMENSIONS */}

              <div className="dimension-row">


                <div className="input-group">

                  <label>
                    Width
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={width}
                    onChange={(e) =>
                      handleWidthChange(
                        e.target.value
                      )
                    }
                  />

                </div>


                <div className="dimension-x">
                  ×
                </div>


                <div className="input-group">

                  <label>
                    Height
                  </label>

                  <input
                    type="number"
                    min="1"
                    value={height}
                    onChange={(e) =>
                      handleHeightChange(
                        e.target.value
                      )
                    }
                  />

                </div>

              </div>


              {/* RATIO */}

              <label className="ratio-checkbox">

                <input
                  type="checkbox"
                  checked={lockRatio}
                  onChange={(e) =>
                    setLockRatio(
                      e.target.checked
                    )
                  }
                />

                Lock aspect ratio

              </label>


              {/* FORMAT */}

              <div className="format-group">

                <label>
                  Output format
                </label>

                <select
                  value={outputFormat}
                  onChange={(e) => {

                    setOutputFormat(
                      e.target.value
                    );

                    setOutputUrl("");

                  }}
                >

                  <option value="image/jpeg">
                    JPG
                  </option>

                  <option value="image/png">
                    PNG
                  </option>

                  <option value="image/webp">
                    WEBP
                  </option>

                </select>

              </div>


              {/* ACTIONS */}

              <div className="resizer-actions">


                <button
                  className="resize-button"
                  onClick={
                    resizeImage
                  }
                  type="button"
                >
                  Resize Image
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


              {/* =================
                  COMMON DOWNLOAD
              ================== */}

              {outputUrl && (

                <DownloadFile

                  downloadUrl={
                    outputUrl
                  }

                  defaultName={
                    getDefaultName()
                  }

                  extension={
                    getExtension()
                  }

                />

              )}

            </div>

          </section>

        )}

      </div>

    </main>
  );
}

export default ImageResizer;