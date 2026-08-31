import { Link } from "react-router-dom";
import "./Navbar.css";
import logo from "../assets/tstools-logo.png";
function Navbar() {
  return (
    <nav className="navbar">

      <div className="navbar-inner">

        {/* Logo */}

        <Link to="/" className="logo">
           <img
            src={logo}
            alt="TSTools"
          />
          <span className="logo-ts">TS</span>
          <span className="logo-tools">Tools</span>
        </Link>


        {/* Navigation */}

        <div className="nav-links">

          <Link
            to="/"
            className="nav-link"
          >
            Home
          </Link>

          <Link
            to="/tools"
            className="all-tools-btn"
          >
            All Tools
            <span>↗</span>
          </Link>

        </div>

      </div>

    </nav>
  );
}

export default Navbar;