function Header() {
  return (
    <>
      {/* Top Header */}
      <div className="top-header">
        <div className="container-fluid px-5">
          <div className="d-flex justify-content-between align-items-center">
            <div className="header-left">
              <span className="me-3">उत्तराखंड</span>
              <span>UTTARAKHAND</span>
            </div>
            <div className="header-actions">
              <button className="btn btn-outline-dark btn-sm me-2">
                <i className="fas fa-search text-dark"></i>
              </button>
              <button className="btn btn-outline-dark btn-sm me-2">
                <i className="fas fa-print text-dark"></i>
              </button>
              <button className="btn btn-outline-dark btn-sm me-2">
                <i className="fas fa-sitemap text-dark"></i>
              </button>
              <button className="btn btn-outline-dark btn-sm me-2">
                <i className="fas fa-users text-dark"></i>
              </button>
              <button className="btn btn-outline-dark btn-sm me-2">
                <i className="fas fa-plus text-dark"></i>
              </button>
              <button className="btn btn-outline-dark btn-sm">
                <i className="fas fa-adjust text-dark"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="main-header">
        <div className="container-fluid px-5">
          <div className="row align-items-center">
            <div className="col-md-1">
              <div className="logo-container">
                <img
                  src="https://cdnbbsr.s3waas.gov.in/s38208974663db80265e9bfe7b222dcb18/uploads/2024/11/202411292050706312.png"
                  alt="Government of India Emblem"
                  className="govt-emblem"
                />
              </div>
            </div>
            <div className="col-md-9">
              <div className="header-content">
                <div className="dept-hindi">शहरी विकास विभाग, उत्तराखंड</div>
                <h1 className="dept-title">URBAN DEVELOPMENT DEPARTMENT, UTTARAKHAND</h1>
                {/* <p className="header-subtitle">उत्तराखंड सरकार</p> */}
              </div>
            </div>
            <div className="col-md-2 text-center">
              <div className="header-logo">
                <a href="https://udd.uk.gov.in/" target="_blank" rel="noopener noreferrer">
                  <img
                    src="https://cdnbbsr.s3waas.gov.in/s3a9365bd906e11324065c35be476beb0c/uploads/2019/03/2019031587.png"
                    alt="UDD Logo"
                    className="udd-logo"
                    // style={{ width: '100%', height: '100%' }}
                  />
                </a>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}

export default Header;