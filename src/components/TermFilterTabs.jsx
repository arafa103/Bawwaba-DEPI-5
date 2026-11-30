
function TermFilterTabs({ terms, activeTerm, onTermChange, studentId, program }) {
  const allTerms = ['all', ...terms];

  return (
    <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">

      {/* Semester filters */}
      <div className="d-flex gap-2 flex-wrap">
        {allTerms.map((term) => (
          <button
            key={term}
            type="button"
            onClick={() => onTermChange(term)}
            className={`btn btn-sm fw-semibold rounded-3 px-3 py-3 my-2 ${
              activeTerm === term
                ? 'bg-dif-card text-white border-dif-card'
                : 'bg-card text-color border-card'
            }`}
          >
            {term === 'all' ? 'All semesters' : term}
          </button>
        ))}
      </div>

      {/* Student information */}
      <small className="muted-color">
        Student ID {studentId} · {program}
      </small>

    </div>
  );
}

export default TermFilterTabs;
