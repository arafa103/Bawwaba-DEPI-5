function InfoCard({ title, subtitle, items}) {
  return (
    <div className="card border shadow-sm p-4 rounded-3 bg-card border-card h-100">
      <div className="mb-3 pb-2 border-bottom border-card">
        <h5 className="fw-bold m-0 text-color">{title}</h5>
        {subtitle && 
        <small className="muted-color">{subtitle}</small>
        }
      </div>

      <div className="row g-3">
        {items.map((item, index) => (
          <div key={index} className="col-sm-6">
            <small className="muted-color d-block">{item.label}</small>
            <span className="fw-semibold text-color d-block">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default InfoCard;