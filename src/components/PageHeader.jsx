import { Link } from 'react-router-dom';

function PageHeader({ subtitle, title, description, btnText, btnLink, btnIcon}) {
  return (
    <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-3">
      <div>
        <p className="text-uppercase fw-bold fs-6 color-blue mb-0">
          {subtitle}
        </p>
        <h2 className="fw-bold my-1 text-color">
          {title}
        </h2>
        <p className="muted-color mb-0">{description}</p>
      </div>

      {btnText && btnLink && (
        <Link 
          to={btnLink} 
          className="btn d-flex align-items-center gap-2 border shadow-sm bg-card text-color border-card mt-lg-3"
        >
          <i className={btnIcon}></i> {btnText}
        </Link>
      )}
    </div>
  );
}

export default PageHeader;