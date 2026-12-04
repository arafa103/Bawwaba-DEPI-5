function ErrorBox({ message = 'Something went wrong.' }) {
  return (
    <div className="alert alert-danger rounded-3 border" role="alert">
      <strong>Error:</strong> {message}
    </div>
  );
}

export default ErrorBox;