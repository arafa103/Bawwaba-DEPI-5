function StatCard({ title, value, subtitle, icon, isPrimary = false }) {
  return (
    <div className="col-sm-6 col-xl-3">
      <div className={`card shadow-sm p-3 rounded-3 h-100 ${isPrimary ? 'text-white bg-dif-card' : 'border bg-card border-card'}`}>
        <div className="d-flex justify-content-between align-items-center mb-2">
          <small className={isPrimary ? 'dif-card-color' : 'muted-color'}>{title}</small>
          <i className={`bi ${icon} fs-4 ${isPrimary ? '' : 'color-blue'}`}></i>
        </div>
        <h2 className={`fw-bold mb-1 ${isPrimary ? '' : 'text-color'}`}>{value}</h2>
        <p className={`small mb-0 ${isPrimary ? 'dif-card-color' : 'muted-color'}`}>{subtitle}</p>
      </div>
    </div>
  );
}

export default StatCard;