import { useState } from "react";
import { jsPDF } from "jspdf";
import { Helmet } from "react-helmet-async";
import "./ImageToPDF.css";

import DownloadFile from "../../../components/DownloadFile";

function ImageToPDF() {
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);

  const [pageSize, setPageSize] =
    useState("a4");

  const [orientation, setOrientation] =
    useState("portrait");

  const [margin, setMargin] =
    useState(10);

  const [loading, setLoading] =
    useState(false);

  const [downloadUrl, setDownloadUrl] =
    useState("");


  /* =========================
     ADD FILES
  ========================= */

  const handleFiles = (selectedFiles) => {
    const imageFiles =
      Array.from(selectedFiles).filter(
        (file) =>
          file.type.startsWith("image/")
      );

    if (imageFiles.length === 0) {
      alert("Please select image files.");
      return;
    }

    const newFiles =
      imageFiles.map((file) => ({
        file,
        url: URL.createObjectURL(file),
      }));

    setFiles((prev) => [
      ...prev,
      ...newFiles,
    ]);

    setDownloadUrl("");
  };


  /* =========================
     INPUT
  ========================= */

  const handleInput = (e) => {
    handleFiles(e.target.files);

    e.target.value = "";
  };


  /* =========================
     DROP
  ========================= */

  const handleDrop = (e) => {
    e.preventDefault();

    setDragActive(false);

    handleFiles(
      e.dataTransfer.files
    );
  };


  /* =========================
     REMOVE FILE
  ========================= */

  const removeFile = (index) => {
    setFiles((prev) => {

      const removed =
        prev[index];

      if (removed) {
        URL.revokeObjectURL(
          removed.url
        );
      }

      return prev.filter(
        (_, i) => i !== index
      );
    });

    setDownloadUrl("");
  };


  /* =========================
     MOVE FILE
  ========================= */

  const moveFile = (
    index,
    direction
  ) => {

    setFiles((prev) => {

      const updated = [
        ...prev,
      ];

      const newIndex =
        index + direction;

      if (
        newIndex < 0 ||
        newIndex >=
          updated.length
      ) {
        return updated;
      }

      [
        updated[index],
        updated[newIndex],
      ] = [
        updated[newIndex],
        updated[index],
      ];

      return updated;
    });

    setDownloadUrl("");
  };


  /* =========================
     IMAGE → JPEG
  ========================= */

  const imageToJpeg = (file) => {

    return new Promise(
      (resolve, reject) => {

        const objectUrl =
          URL.createObjectURL(
            file
          );

        const image =
          new Image();

        image.onload = () => {

          try {

            const MAX_SIZE = 1800;

            let width =
              image.naturalWidth;

            let height =
              image.naturalHeight;


            if (
              width > MAX_SIZE ||
              height > MAX_SIZE
            ) {

              const ratio =
                Math.min(
                  MAX_SIZE / width,
                  MAX_SIZE / height
                );

              width =
                Math.round(
                  width * ratio
                );

              height =
                Math.round(
                  height * ratio
                );
            }


            const canvas =
              document.createElement(
                "canvas"
              );

            canvas.width =
              width;

            canvas.height =
              height;


            const context =
              canvas.getContext(
                "2d",
                {
                  alpha: false,
                }
              );


            if (!context) {
              throw new Error(
                "Canvas is not supported."
              );
            }


            /*
              White background
              for transparent PNG/WEBP
            */

            context.fillStyle =
              "#ffffff";

            context.fillRect(
              0,
              0,
              width,
              height
            );


            context.drawImage(
              image,
              0,
              0,
              width,
              height
            );


            const jpegData =
              canvas.toDataURL(
                "image/jpeg",
                0.85
              );


            URL.revokeObjectURL(
              objectUrl
            );


            resolve({
              data: jpegData,
              width,
              height,
            });

          } catch (error) {

            URL.revokeObjectURL(
              objectUrl
            );

            reject(error);
          }
        };


        image.onerror = () => {

          URL.revokeObjectURL(
            objectUrl
          );

          reject(
            new Error(
              `Unable to load image: ${file.name}`
            )
          );
        };


        image.src =
          objectUrl;
      }
    );
  };


  /* =========================
     CREATE PDF
  ========================= */

  const createPDF = async () => {

    if (files.length === 0) {
      alert(
        "Please add at least one image."
      );

      return;
    }


    setLoading(true);

    setDownloadUrl("");


    try {

      const pdf =
        new jsPDF({
          orientation,
          unit: "mm",
          format: pageSize,
          compress: true,
        });


      for (
        let i = 0;
        i < files.length;
        i++
      ) {

        const imageData =
          await imageToJpeg(
            files[i].file
          );


        /*
          New page for every
          image except first.
        */

        if (i > 0) {

          pdf.addPage(
            pageSize,
            orientation
          );
        }


        const pageWidth =
          pdf.internal.pageSize
            .getWidth();

        const pageHeight =
          pdf.internal.pageSize
            .getHeight();


        const availableWidth =
          pageWidth -
          margin * 2;

        const availableHeight =
          pageHeight -
          margin * 2;


        /*
          Keep image aspect ratio
        */

        const imageRatio =
          imageData.width /
          imageData.height;


        let imageWidth =
          availableWidth;

        let imageHeight =
          imageWidth /
          imageRatio;


        if (
          imageHeight >
          availableHeight
        ) {

          imageHeight =
            availableHeight;

          imageWidth =
            imageHeight *
            imageRatio;
        }


        /*
          Center image
        */

        const x =
          (pageWidth -
            imageWidth) /
          2;

        const y =
          (pageHeight -
            imageHeight) /
          2;


        pdf.addImage(
          imageData.data,
          "JPEG",
          x,
          y,
          imageWidth,
          imageHeight,
          undefined,
          "MEDIUM"
        );


        /*
          Give browser time
        */

        await new Promise(
          (resolve) =>
            setTimeout(
              resolve,
              20
            )
        );
      }


      /*
        PDF Blob
      */

      const pdfBlob =
        pdf.output("blob");


      /*
        Browser URL
      */

      const url =
        URL.createObjectURL(
          pdfBlob
        );


      setDownloadUrl(url);

    } catch (error) {

      console.error(
        "PDF creation error:",
        error
      );

      alert(
        "Unable to create the PDF. Please try a smaller image or fewer images."
      );

    } finally {

      setLoading(false);
    }
  };


  /* =========================
     CLEAR ALL
  ========================= */

  const clearAll = () => {

    files.forEach(
      (item) => {
        URL.revokeObjectURL(
          item.url
        );
      }
    );

    if (downloadUrl) {
      URL.revokeObjectURL(
        downloadUrl
      );
    }

    setFiles([]);

    setDownloadUrl("");
  };


  /* =========================
     DEFAULT DOWNLOAD NAME
  ========================= */

  const getDefaultName = () => {

    if (!files.length) {
      return "Images-TS";
    }


    const originalName =
      files[0].file.name.replace(
        /\.[^/.]+$/,
        ""
      );


    return `${originalName}-TS`;
  };


  /* =========================
     UI
  ========================= */

  return (
    <>
      <Helmet>

        <title>
          Image to PDF Converter | JPG PNG to PDF - TSTools
        </title>

        <meta
          name="description"
          content="Convert JPG, PNG and other images to PDF online for free. Create PDF files from multiple images with TSTools."
        />

        <meta
          name="keywords"
          content="image to pdf, jpg to pdf, png to pdf, image converter, images to pdf online"
        />

      </Helmet>


      <main className="image-pdf-page">

        <div className="image-pdf-container">


          {/* =====================
              HEADING
          ====================== */}

          <div className="image-pdf-heading">

            <h1>
              Image to PDF
            </h1>

            <p>
              Convert multiple images
              into a single PDF file.
            </p>

          </div>


          {/* =====================
              UPLOAD
          ====================== */}

          <label
            className={`image-pdf-upload ${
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

            <div className="image-pdf-upload-content">

              <h3>
                Drop images here
              </h3>

              <p>
                or
              </p>

              <span>
                Choose Images
              </span>

              <small>
                JPG, JPEG, PNG, WEBP
              </small>

            </div>


            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleInput}
            />

          </label>


          {/* =====================
              SELECTED IMAGES
          ====================== */}

          {files.length > 0 && (

            <>

              <section className="selected-images">

                <div className="selected-header">

                  <h2>
                    Images ({files.length})
                  </h2>


                  <button
                    onClick={clearAll}
                    type="button"
                  >
                    Clear All
                  </button>

                </div>


                <div className="image-list">

                  {files.map(
                    (item, index) => (

                      <div
                        className="image-item"
                        key={`${item.file.name}-${index}`}
                      >

                        <img
                          src={item.url}
                          alt={item.file.name}
                        />


                        <div className="image-info">

                          <strong>
                            {item.file.name}
                          </strong>

                          <span>
                            {(
                              item.file.size /
                              1024
                            ).toFixed(1)}
                            {" "}
                            KB
                          </span>

                        </div>


                        <div className="image-actions">

                          <button
                            type="button"
                            onClick={() =>
                              moveFile(
                                index,
                                -1
                              )
                            }
                            disabled={
                              index === 0
                            }
                          >
                            ↑
                          </button>


                          <button
                            type="button"
                            onClick={() =>
                              moveFile(
                                index,
                                1
                              )
                            }
                            disabled={
                              index ===
                              files.length - 1
                            }
                          >
                            ↓
                          </button>


                          <button
                            type="button"
                            onClick={() =>
                              removeFile(
                                index
                              )
                            }
                          >
                            ×
                          </button>

                        </div>

                      </div>

                    )
                  )}

                </div>

              </section>


              {/* =====================
                  PDF OPTIONS
              ====================== */}

              <section className="pdf-options">

                <h2>
                  PDF Options
                </h2>


                <div className="options-grid">


                  {/* PAGE SIZE */}

                  <div className="option-group">

                    <label>
                      Page Size
                    </label>

                    <select
                      value={pageSize}
                      onChange={(e) =>
                        setPageSize(
                          e.target.value
                        )
                      }
                    >

                      <option value="a4">
                        A4
                      </option>

                      <option value="letter">
                        Letter
                      </option>

                      <option value="a5">
                        A5
                      </option>

                    </select>

                  </div>


                  {/* ORIENTATION */}

                  <div className="option-group">

                    <label>
                      Orientation
                    </label>

                    <select
                      value={orientation}
                      onChange={(e) =>
                        setOrientation(
                          e.target.value
                        )
                      }
                    >

                      <option value="portrait">
                        Portrait
                      </option>

                      <option value="landscape">
                        Landscape
                      </option>

                    </select>

                  </div>


                  {/* MARGIN */}

                  <div className="option-group">

                    <label>
                      Margin
                    </label>

                    <select
                      value={margin}
                      onChange={(e) =>
                        setMargin(
                          Number(
                            e.target.value
                          )
                        )
                      }
                    >

                      <option value="0">
                        No Margin
                      </option>

                      <option value="5">
                        Small
                      </option>

                      <option value="10">
                        Normal
                      </option>

                      <option value="20">
                        Large
                      </option>

                    </select>

                  </div>

                </div>


                {/* CREATE */}

                <button
                  className="create-pdf-button"
                  onClick={createPDF}
                  disabled={loading}
                  type="button"
                >

                  {loading
                    ? "Creating PDF..."
                    : "Create PDF"}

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
                      getDefaultName()
                    }

                    extension=".pdf"

                  />

                )}

              </section>

            </>
          )}

        </div>

      </main>
    </>
  );
}

export default ImageToPDF;