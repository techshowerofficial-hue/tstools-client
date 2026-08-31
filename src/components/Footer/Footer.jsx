import { Link } from "react-router-dom";
import "./Footer.css";
import logo from "../../assets/tstools-logo.png";

function Footer() {
  return (
    <footer className="footer">

      <div className="footer-container">

        <div className="footer-main">

          {/* Brand */}

          <div className="footer-brand">

            <Link to="/" className="footer-logo">
<img
            src={logo}
            alt="TSTools"
          />
              TS<span>Tools</span>
            </Link>

            <p>
              Simple, fast and useful online tools
              for everyday tasks.
            </p>

            <p className="built-by">
              A product by{" "}
              <a
                href="https://www.techshower.in"
                target="_blank"
                rel="noopener noreferrer"
              >
                Tech Shower
              </a>
            </p>

          </div>


          {/* Tools */}

          <div className="footer-column">

            <h3>Tools</h3>

            <Link to="/tools/pdf-merger">
              PDF Merger
            </Link>

            <Link to="/tools/pdf-compressor">
              PDF Compressor
            </Link>

            <Link to="/tools/pdf-splitter">
              PDF Splitter
            </Link>

            <Link to="/tools/image-to-pdf">
              Image to PDF
            </Link>

            <Link to="/tools/image-compressor">
              Image Compressor
            </Link>

            <Link to="/tools/image-resizer">
              Image Resizer
            </Link>

            <Link to="/tools/text-to-pdf">
              Text to PDF
            </Link>

          </div>


          {/* Categories */}

          <div className="footer-column">

            <h3>Categories</h3>

            <a href="#all-tools">
              PDF Tools
            </a>

            <a href="#all-tools">
              Image Tools
            </a>

            <a href="#all-tools">
              Text Tools
            </a>

            <Link to="/">
              All Tools
            </Link>

          </div>


          {/* Contact */}

          <div className="footer-column">

            <h3>Contact</h3>

            <a
              href="https://www.techshower.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              www.techshower.in
            </a>

            <a href="mailto:techshowerofficial@gmail.com">
              techshowerofficial@gmail.com
            </a>

            {/* Replace # with official Instagram URL */}

            <a
              href="https://www.instagram.com/tech_shower/?hl=en"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram ↗
            </a>

          </div>

        </div>


        {/* Bottom */}

        <div className="footer-bottom">

          <p>
            © {new Date().getFullYear()} Tech Shower.
            All rights reserved.
          </p>

          <div className="footer-bottom-links">

            <span>
              TSTools
            </span>

            <span>
              •
            </span>

            <span>
              Free Online Tools
            </span>

          </div>

        </div>

      </div>

    </footer>
  );
}

export default Footer;