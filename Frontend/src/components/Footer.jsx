import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="footer">
      <div className="container-fluid p-0">
        {/* Footer Menu Section */}
        <div className="footer-menu-section">
          <div className="footer-menu">
            <a href="#" className="footer-menu-item">Feedback</a>
            <span className="footer-separator">/</span>
            <a href="#" className="footer-menu-item">Website Policies</a>
            <span className="footer-separator">/</span>
            <a href="#" className="footer-menu-item">Contact Us</a>
            <span className="footer-separator">/</span>
            <a href="#" className="footer-menu-item">Help</a>
            <span className="footer-separator">/</span>
            <a href="#" className="footer-menu-item">Web Information Manager</a>
          </div>
        </div>

        <div className="text-center footer-content">
          <p>Content Owned by Urban Development Department UK</p>
          <p>Developed and hosted by <a href="#" className="footer-link">National Informatics Centre</a>,<br /> <a href="#" className="footer-link">Ministry of Electronics & Information Technology</a>, Government of India</p>
          <p><strong>Last Updated:</strong> Jun 11, 2025</p>
        </div>

        <div className="footer-logos">
          <div className="footer-logo">
            <Link to="#" >
              <img src="https://udd.uk.gov.in/wp-content/themes/sdo-theme/images/S3WaaS.svg" alt="SWaaS" />
            </Link>
          </div>
          <div className="footer-logo">
            <Link to="#" >
              <img src="https://udd.uk.gov.in/wp-content/themes/sdo-theme/images/NIC.svg" alt="NIC" />
            </Link>
          </div>
          <div className="footer-logo">
            <Link to="#" >
              <img src="https://udd.uk.gov.in/wp-content/themes/sdo-theme/images/Digital-India.svg" alt="Digital India" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;