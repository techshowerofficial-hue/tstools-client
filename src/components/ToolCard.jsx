import { Link } from "react-router-dom";
import "./ToolCard.css";

const toolVisuals = {
  IMG: {
    icon: "🖼️",
    className: "visual-img",
  },

  PDF: {
    icon: "📄",
    className: "visual-pdf",
  },

  DOC: {
    icon: "W",
    className: "visual-word",
  },

  PPT: {
    icon: "P",
    className: "visual-ppt",
  },

  TXT: {
    icon: "T",
    className: "visual-text",
  },
};

function ToolCard({
  title,
  description,
  path,
  type,
}) {
  const visual =
    toolVisuals[type] || toolVisuals.PDF;

  return (
    <Link
      to={path}
      className="tool-card"
    >

      {/* VISUAL */}

      <div
        className={`tool-visual ${visual.className}`}
      >
        <div className="tool-file-icon">
          {visual.icon}
        </div>

        {/* Conversion arrow */}

        {title.includes(" to ") && (
          <div className="tool-arrow">
            →
          </div>
        )}

        <div className="tool-file-label">
          {type === "DOC" && "WORD"}

          {type === "PPT" && "POWERPOINT"}

          {type === "PDF" && "PDF"}

          {type === "IMG" && "IMAGE"}

          {type === "TXT" && "TEXT"}
        </div>
      </div>


      {/* CONTENT */}

      <div className="tool-card-content">

        <h3>
          {title}
        </h3>

        <p>
          {description}
        </p>

        <div className="tool-open">
          Open Tool
          <span>→</span>
        </div>

      </div>

    </Link>
  );
}

export default ToolCard;