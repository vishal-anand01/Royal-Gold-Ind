import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const navItems = [
    {
      name: "LOGIN",
      to: "/login",
      icon: "fas fa-sign-in-alt"
    },
  ];

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1200);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <>
      <nav className="navbar navbar-expand-xl navbar-dark bg-dark">
        <div className="container-fluid">
          {isMobile && (
            <button
              className="navbar-toggler"
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-expanded={isMenuOpen}
            >
              <i className="fas fa-bars text-white"></i>
            </button>
          )}

          <div className={`navbar-collapse ${isMobile ? '' : 'show'}`}>
            <ul className="navbar-nav mx-auto">
              {navItems.map((item, index) => (
                <li key={index} className={`nav-item ${item.dropdown ? 'dropdown' : ''}`}>
                  {!item.dropdown ? (
                    <Link className="nav-link" to={item.to}>
                      <i className={`${item.icon} me-2`}></i>{item.name}
                    </Link>
                  ) : (
                    <div className="nav-item dropdown">
                      <span
                        className="nav-link dropdown-toggle"
                        role="button"
                        data-bs-toggle="dropdown"
                        aria-expanded="false"
                        style={{ cursor: "pointer" }}
                      >
                        <i className={`${item.icon} me-2`}></i>{item.name}
                      </span>
                      <ul className="dropdown-menu">
                        {item.dropdown.map((dropItem, dropIndex) => (
                          <li key={dropIndex}>
                            <Link className="dropdown-item" to={dropItem.to}>
                              {dropItem.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar */}
      {isMobile && (
        <>
          <div
            className={`sidebar-overlay ${isMenuOpen ? 'show' : ''}`}
            onClick={() => setIsMenuOpen(false)}
          ></div>
          <div className={`mobile-sidebar ${isMenuOpen ? 'show' : ''}`}>
            <div className="sidebar-header d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Menu</h5>
              <button className="close-btn" onClick={() => setIsMenuOpen(false)}>
                <i className="fas fa-times"></i>
              </button>
            </div>
            <ul className="sidebar-nav list-unstyled ps-0">
              {navItems.map((item, index) => (
                <li key={index} className="mb-2">
                  {!item.dropdown ? (
                    <Link
                      to={item.to}
                      className="d-block text-white text-decoration-none"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <i className={`${item.icon} me-2`}></i>{item.name}
                    </Link>
                  ) : (
                    <>
                      <div className="fw-bold text-white">
                        <i className={`${item.icon} me-2`}></i>{item.name}
                      </div>
                      <ul className="ps-3">
                        {item.dropdown.map((dropItem, dropIndex) => (
                          <li key={dropIndex}>
                            <Link
                              to={dropItem.to}
                              onClick={() => setIsMenuOpen(false)}
                              className="d-block text-white text-decoration-none py-1"
                            >
                              {dropItem.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </>
  );
}

export default Navigation;
