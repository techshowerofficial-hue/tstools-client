import { useState } from "react";
import { jsPDF } from "jspdf";
import "./TextToPDF.css";
import { Helmet } from "react-helmet-async";
import notoSans from "../../../fonts/NotoSans-Regular.ttf";
function TextToPDF() {
  const [text, setText] = useState("");
  const [fontSize, setFontSize] = useState(14);
  const [fontStyle, setFontStyle] = useState("normal");
  const [alignment, setAlignment] = useState("left");
  const [pageSize, setPageSize] = useState("a4");
  const [margin, setMargin] = useState(20);
  const [loading, setLoading] = useState(false);

  /* =========================
     CLEAN TEXT
  ========================= */

  const cleanText = (value) => {
    return value
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  };

  /* =========================
     CREATE PDF
  ========================= */

const createPDF = () => {
  if (!text.trim()) {
    alert("Please enter some text first.");
    return;
  }

  setLoading(true);

  try {
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: pageSize,
    });

    /*
      =========================
      UNICODE FONT
      =========================
    */

    pdf.addFont(
      notoSans,
      "NotoSans",
      "normal"
    );

    pdf.setFont(
      "NotoSans",
      "normal"
    );

    pdf.setFontSize(fontSize);


    /*
      =========================
      PAGE SIZE
      =========================
    */

    const pageWidth =
      pdf.internal.pageSize.getWidth();

    const pageHeight =
      pdf.internal.pageSize.getHeight();

    const usableWidth =
      pageWidth - margin * 2;


    /*
      =========================
      SPACING
      =========================
    */

    const lineHeight =
      fontSize * 0.42;

    const paragraphGap =
      lineHeight * 0.7;


    /*
      =========================
      CLEAN TEXT
      =========================
    */

    const cleanedText = text
      .replace(/\r\n/g, "\n")
      .replace(/\r/g, "\n")
      .replace(/[ \t]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();

    const paragraphs =
      cleanedText.split("\n");


    /*
      =========================
      START POSITION
      =========================
    */

    let y = margin;


    /*
      =========================
      WRITE TEXT
      =========================
    */

    paragraphs.forEach(
      (paragraph) => {

        const cleanParagraph =
          paragraph.trim();


        /*
          BLANK LINE
        */

        if (!cleanParagraph) {

          y += paragraphGap;

          if (
            y >
            pageHeight - margin
          ) {
            pdf.addPage();

            y = margin;

            pdf.setFont(
              "NotoSans",
              "normal"
            );

            pdf.setFontSize(
              fontSize
            );
          }

          return;
        }


        /*
          WRAP TEXT
        */

        const lines =
          pdf.splitTextToSize(
            cleanParagraph,
            usableWidth
          );


        lines.forEach((line) => {

          /*
            NEW PAGE
          */

          if (
            y + lineHeight >
            pageHeight - margin
          ) {

            pdf.addPage();

            y = margin;

            pdf.setFont(
              "NotoSans",
              "normal"
            );

            pdf.setFontSize(
              fontSize
            );
          }


          /*
            ALIGNMENT
          */

          let x;

          if (
            alignment === "center"
          ) {

            x = pageWidth / 2;

          } else if (
            alignment === "right"
          ) {

            x =
              pageWidth - margin;

          } else {

            x = margin;

          }


          /*
            WRITE LINE
          */

          pdf.text(
            line,
            x,
            y,
            {
              align: alignment,
            }
          );

          y += lineHeight;

        });


        /*
          PARAGRAPH GAP
        */

        y +=
          paragraphGap * 0.35;

      }
    );


    /*
      =========================
      SAVE
      =========================
    */

    pdf.save(
      "TSTools-Text.pdf"
    );

  } catch (error) {

    console.error(
      "TEXT TO PDF ERROR:",
      error
    );

    alert(
      "Unable to create PDF."
    );

  } finally {

    setLoading(false);
  }
};

  /* =========================
     CLEAR
  ========================= */

  const clearText = () => {
    setText("");
  };

  return (
    <>
      <Helmet>
        <title>
          Text to PDF Converter Online - TSTools
        </title>

        <meta
          name="description"
          content="Convert text into a PDF online with customizable font size, alignment, page size and margins."
        />

        <meta
          name="keywords"
          content="text to pdf, convert text to pdf, text pdf converter, text to pdf online, free text to pdf"
        />
      </Helmet>

      <main className="text-pdf-page">
        <div className="text-pdf-container">

          {/* HEADING */}

          <div className="text-pdf-heading">
            <h1>Text to PDF</h1>

            <p>
              Write or paste your text and convert it into a PDF.
            </p>
          </div>


          {/* EDITOR */}

          <section className="text-pdf-editor">

            <div className="editor-header">
              <h2>Enter your text</h2>

              <span>
                {text.length} characters
              </span>
            </div>


            <textarea
              className="text-input"
              value={text}
              onChange={(e) =>
                setText(e.target.value)
              }
              placeholder="Write or paste your text here..."
            />


            {/* OPTIONS */}

            <div className="editor-options">

              <div className="option">
                <label>Font Size</label>

                <select
                  value={fontSize}
                  onChange={(e) =>
                    setFontSize(
                      Number(e.target.value)
                    )
                  }
                >
                  <option value="10">10</option>
                  <option value="12">12</option>
                  <option value="14">14</option>
                  <option value="16">16</option>
                  <option value="18">18</option>
                  <option value="20">20</option>
                  <option value="24">24</option>
                  <option value="28">28</option>
                </select>
              </div>


              <div className="option">
                <label>Font Style</label>

                <select
                  value={fontStyle}
                  onChange={(e) =>
                    setFontStyle(e.target.value)
                  }
                >
                  <option value="normal">
                    Normal
                  </option>

                  <option value="bold">
                    Bold
                  </option>

                  <option value="italic">
                    Italic
                  </option>

                  <option value="bolditalic">
                    Bold Italic
                  </option>
                </select>
              </div>


              <div className="option">
                <label>Alignment</label>

                <select
                  value={alignment}
                  onChange={(e) =>
                    setAlignment(e.target.value)
                  }
                >
                  <option value="left">
                    Left
                  </option>

                  <option value="center">
                    Center
                  </option>

                  <option value="right">
                    Right
                  </option>
                </select>
              </div>


              <div className="option">
                <label>Page Size</label>

                <select
                  value={pageSize}
                  onChange={(e) =>
                    setPageSize(e.target.value)
                  }
                >
                  <option value="a4">
                    A4
                  </option>

                  <option value="a5">
                    A5
                  </option>

                  <option value="letter">
                    Letter
                  </option>
                </select>
              </div>


              <div className="option">
                <label>Margin</label>

                <select
                  value={margin}
                  onChange={(e) =>
                    setMargin(
                      Number(e.target.value)
                    )
                  }
                >
                  <option value="10">
                    Small
                  </option>

                  <option value="20">
                    Normal
                  </option>

                  <option value="30">
                    Large
                  </option>
                </select>
              </div>

            </div>


            {/* ACTIONS */}

            <div className="editor-actions">

              <button
                className="create-text-pdf"
                onClick={createPDF}
                disabled={loading}
              >
                {loading
                  ? "Creating PDF..."
                  : "Create PDF"}
              </button>


              <button
                className="clear-text"
                onClick={clearText}
              >
                Clear
              </button>

            </div>

          </section>


          {/* PREVIEW */}

          <section className="text-preview">

            <div className="preview-header">
              <h2>Preview</h2>

              <span>
                Live Preview
              </span>
            </div>


            <div
              className="preview-paper"
              style={{
                fontSize: `${fontSize}px`,

                fontWeight:
                  fontStyle.includes("bold")
                    ? "700"
                    : "400",

                fontStyle:
                  fontStyle.includes("italic")
                    ? "italic"
                    : "normal",

                textAlign: alignment,

                padding: `${margin * 3.78}px`,
              }}
            >

              {text ? (
                cleanText(text)
                  .split("\n")
                  .map((line, index) => (

                    <div
                      key={index}
                      className={
                        line.trim()
                          ? "preview-line"
                          : "preview-space"
                      }
                    >
                      {line.trim() || "\u00A0"}
                    </div>

                  ))
              ) : (
                <span className="preview-placeholder">
                  Your text preview will appear here.
                </span>
              )}

            </div>

          </section>

        </div>
      </main>
    </>
  );
}

export default TextToPDF;