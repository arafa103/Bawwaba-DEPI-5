function EmptyState({ title = "No data found", message = "There is nothing to display right now." }) {
  return (
    <div className="text-center py-5 px-3 border rounded-3 bg-card border-card">
      <i className="bi bi-inbox fs-1 muted-color"></i>
      <h5 className="fw-bold mt-2 text-color">{title}</h5>
      <p className="muted-color small mb-0">{message}</p>
    </div>
  );
}

export default EmptyState;