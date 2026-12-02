import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { listStudents } from '../../services/studentService';
import Topbar from '../../components/Topbar';
import { db } from '../../config/firebase';
import { addDoc, collection } from 'firebase/firestore';

export default function StudentDirectory() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('All');
  const [standingFilter, setStandingFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // حالات نافذة إضافة طالب جديد (+ Add student Modal)
  const [showAddModal, setShowAddModal] = useState(false);
  const [savingStudent, setSavingStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    studentId: '',
    email: '',
    department: 'Computer Science',
    year: 1,
    cumulativeGpa: '3.00',
    creditsEarned: 0,
    standing: 'Good standing',
  });

  const navigate = useNavigate();

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const data = await listStudents();
      setStudents(data);
    } catch (err) {
      console.error('Error fetching students:', err);
      setError('Failed to load student directory from Firestore.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const normalizedStudents = students.map((s, idx) => {
    const name = s.name || s.fullName || 'Student Name';
    const parts = name.trim().split(' ');
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
        : name.slice(0, 2).toUpperCase();

    const gpa = Number(s.cumulativeGpa ?? s.cgpa ?? s.gpa ?? 0);
    let standing = s.standing || s.status;
    if (!standing) {
      if (gpa < 1.85) standing = 'Probation';
      else if (gpa < 2.0) standing = 'At risk';
      else standing = 'Good standing';
    }

    const rawYear = s.year || s.level || 1;
    const yearLabel = String(rawYear).startsWith('Year')
      ? String(rawYear)
      : `Year ${String(rawYear).replace(/\D/g, '') || 1}`;

    return {
      docId: s.docId || s.id || `doc-${idx}`,
      studentId: String(s.studentId || s.universityId || `202500${idx + 1}`),
      name,
      initials,
      email: s.email || 'student@cct.edu.eg',
      department: s.department || s.program || 'Computer Science',
      year: yearLabel,
      gpa: gpa.toFixed(2),
      gpaNum: gpa,
      credits: s.creditsEarned ?? s.completedCredits ?? s.credits ?? 30,
      standing,
    };
  });

  // إحصائيات الكروت العلوية (KPIs)
  const totalCount = normalizedStudents.length;
  const activeCount = normalizedStudents.filter((s) => s.standing === 'Good standing').length;
  const probationCount = normalizedStudents.filter((s) => s.standing !== 'Good standing').length;
  const departmentsCount = new Set(normalizedStudents.map((s) => s.department)).size || 4;

  // البحث والفلترة
  const filteredStudents = normalizedStudents.filter((st) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      st.name.toLowerCase().includes(q) ||
      st.studentId.toLowerCase().includes(q) ||
      st.email.toLowerCase().includes(q);
    const matchesDept = departmentFilter === 'All' || st.department === departmentFilter;
    const matchesStanding = standingFilter === 'All' || st.standing === standingFilter;
    const matchesYear = yearFilter === 'All' || st.year === yearFilter;
    return matchesSearch && matchesDept && matchesStanding && matchesYear;
  });

  const resetFilters = () => {
    setSearchTerm('');
    setDepartmentFilter('All');
    setStandingFilter('All');
    setYearFilter('All');
    setCurrentPage(1);
  };

  // 1. دالة تصدير الجدول كملف CSV (Export CSV)
  const handleExportCSV = () => {
    if (filteredStudents.length === 0) {
      alert('No students available to export.');
      return;
    }

    const headers = ['Student ID', 'Full Name', 'Email', 'Department', 'Academic Year', 'GPA', 'Credits Earned', 'Standing'];
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

    const rows = filteredStudents.map((st) =>
      [
        st.studentId,
        st.name,
        st.email,
        st.department,
        st.year,
        st.gpa,
        st.credits,
        st.standing,
      ]
        .map(escapeCell)
        .join(',')
    );

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `bawwaba-students-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // 2. دالة إضافة طالب جديد إلى Firestore (+ Add student)
  const handleAddStudent = async (e) => {
    e.preventDefault();
    try {
      setSavingStudent(true);
      const cleanId = newStudent.studentId.trim();
      const payload = {
        name: newStudent.name.trim(),
        studentId: cleanId,
        email: newStudent.email.trim(),
        collegeEmail: `${cleanId}@bawwaba.edu`,
        department: newStudent.department,
        program: `BSc ${newStudent.department}`,
        year: Number(newStudent.year),
        currentTerm: 'Fall 2026',
        cumulativeGpa: Number(newStudent.cumulativeGpa),
        cgpa: Number(newStudent.cumulativeGpa),
        creditsEarned: Number(newStudent.creditsEarned),
        completedCredits: Number(newStudent.creditsEarned),
        standing: newStudent.standing,
        status: 'Active student',
      };

      await addDoc(collection(db, 'students'), payload);

      setShowAddModal(false);
      setNewStudent({
        name: '',
        studentId: '',
        email: '',
        department: 'Computer Science',
        year: 1,
        cumulativeGpa: '3.00',
        creditsEarned: 0,
        standing: 'Good standing',
      });
      await fetchStudents();
    } catch (err) {
      console.error('Error adding student:', err);
      alert('Failed to add student. Check Firestore permissions or console.');
    } finally {
      setSavingStudent(false);
    }
  };

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage);

  const getStandingBadge = (standing) => {
    const lower = standing.toLowerCase();
    if (lower.includes('probation')) return 'bg-danger-subtle text-danger';
    if (lower.includes('risk')) return 'bg-warning-subtle text-warning';
    return 'bg-success-subtle text-success';
  };

  return (
    <>
      <Topbar />
      <div className="container-fluid bg-page text-color min-vh-100 p-4 p-md-5">
        
        {/* Top Breadcrumb & Title */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <p className="color-blue fw-bold text-uppercase mb-1" style={{ fontSize: '0.75rem', letterSpacing: '0.08em' }}>
              ADMINISTRATION / FALL 2026
            </p>
            <h1 className="font-lora fw-normal text-color mb-1">Student directory</h1>
            <p className="muted-color small mb-0">
              A complete view of your students, with the details that matter.
            </p>
          </div>
          <div className="d-flex gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="btn bg-card text-color border border-card px-3 py-2 rounded-3 small fw-semibold"
            >
              <i className="bi bi-download me-2"></i>Export CSV
            </button>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="btn navy text-white px-3 py-2 rounded-3 small fw-semibold"
            >
              + Add student
            </button>
          </div>
        </div>

        {/* Top KPI Summary Cards */}
        <div className="row g-3 mb-4">
          <div className="col-sm-6 col-xl-3">
            <div className="bg-card border border-card rounded-4 p-4 h-100 shadow-sm">
              <span className="muted-color small fw-semibold d-block mb-2">Total students</span>
              <h2 className="font-lora fw-bold text-color mb-1">{loading ? '...' : totalCount}</h2>
              <span className="muted-color small">Across all {departmentsCount} departments</span>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="bg-card border border-card rounded-4 p-4 h-100 shadow-sm">
              <span className="muted-color small fw-semibold d-block mb-2">Active enrollment</span>
              <h2 className="font-lora fw-bold text-color mb-1">{loading ? '...' : activeCount}</h2>
              <span className="small text-success fw-semibold">
                {totalCount > 0 ? Math.round((activeCount / totalCount) * 100) : 0}% in good standing
              </span>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="bg-card border border-card rounded-4 p-4 h-100 shadow-sm">
              <span className="muted-color small fw-semibold d-block mb-2">Academic probation</span>
              <h2 className="font-lora fw-bold text-color mb-1">{loading ? '...' : probationCount}</h2>
              <span className="muted-color small">Requires advisor follow-up</span>
            </div>
          </div>

          <div className="col-sm-6 col-xl-3">
            <div className="bg-dif-card dif-card-color rounded-4 p-4 h-100 shadow-sm">
              <span className="small fw-semibold opacity-75 d-block mb-2">Departments</span>
              <h2 className="font-lora fw-bold mb-1">{departmentsCount}</h2>
              <span className="small opacity-75">CS · IS · IT · Software Eng.</span>
            </div>
          </div>
        </div>

        {error && <div className="alert alert-danger small rounded-3">{error}</div>}

        {/* Search & Filter Box */}
        <div className="bg-card border border-card rounded-4 p-4 mb-4 shadow-sm">
          <div className="mb-3">
            <h5 className="fw-bold text-color mb-1">Browse students</h5>
            <p className="muted-color small mb-0">Review academic standing, records, and enrollment.</p>
          </div>

          <div className="row g-3 align-items-end">
            <div className="col-md-4">
              <label className="form-label small fw-semibold muted-color">Search students</label>
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 muted-color"></i>
                <input
                  type="text"
                  className="form-control bg-page text-color border-card ps-5 rounded-3"
                  placeholder="Name, student ID, or email"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
            </div>

            <div className="col-md-3">
              <label className="form-label small fw-semibold muted-color">Department</label>
              <select
                className="form-select bg-page text-color border-card rounded-3"
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All departments</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Information Systems">Information Systems</option>
                <option value="Information Technology">Information Technology</option>
                <option value="Software Engineering">Software Engineering</option>
              </select>
            </div>

            <div className="col-md-2">
              <label className="form-label small fw-semibold muted-color">Academic standing</label>
              <select
                className="form-select bg-page text-color border-card rounded-3"
                value={standingFilter}
                onChange={(e) => {
                  setStandingFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All standings</option>
                <option value="Good standing">Good standing</option>
                <option value="Probation">Probation</option>
                <option value="At risk">At risk</option>
              </select>
            </div>

            <div className="col-md-2">
              <label className="form-label small fw-semibold muted-color">Academic year</label>
              <select
                className="form-select bg-page text-color border-card rounded-3"
                value={yearFilter}
                onChange={(e) => {
                  setYearFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All years</option>
                <option value="Year 1">Year 1</option>
                <option value="Year 2">Year 2</option>
                <option value="Year 3">Year 3</option>
                <option value="Year 4">Year 4</option>
              </select>
            </div>

            <div className="col-md-1">
              <button
                type="button"
                onClick={resetFilters}
                className="btn bg-page text-color border border-card w-100 rounded-3 small fw-semibold"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="mt-3 pt-2 border-top border-card d-flex justify-content-between align-items-center">
            <span className="muted-color small">
              <strong>{filteredStudents.length}</strong> students match your filters
            </span>
          </div>
        </div>

        {/* Paginated Student Data Table */}
        <div className="bg-card border border-card rounded-4 shadow-sm overflow-hidden">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0 thead-style">
              <thead>
                <tr>
                  <th className="py-3 px-4">STUDENT</th>
                  <th className="py-3">STUDENT ID</th>
                  <th className="py-3">YEAR</th>
                  <th className="py-3">GPA</th>
                  <th className="py-3">CREDITS</th>
                  <th className="py-3">STANDING</th>
                  <th className="py-3 px-4 text-end"></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-5 muted-color">
                      <div className="spinner-border spinner-border-sm color-blue me-2"></div>
                      Loading students...
                    </td>
                  </tr>
                ) : paginatedStudents.length > 0 ? (
                  paginatedStudents.map((st) => (
                    <tr
                      key={st.docId}
                      style={{ cursor: 'pointer' }}
                      onClick={() => navigate(`/admin/students/${st.studentId}`)}
                    >
                      <td className="py-3 px-4">
                        <div className="d-flex align-items-center gap-3">
                          <div
                            className="rounded-circle navy text-white d-flex align-items-center justify-content-center fw-bold small flex-shrink-0"
                            style={{ width: '38px', height: '38px' }}
                          >
                            {st.initials}
                          </div>
                          <div>
                            <p className="fw-semibold mb-0">{st.name}</p>
                            <small className="muted-color">{st.department}</small>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <span>{st.studentId}</span>
                      </td>
                      <td className="py-3">{st.year}</td>
                      <td className="py-3 fw-bold">{st.gpa}</td>
                      <td className="py-3">{st.credits}</td>
                      <td className="py-3">
                        <span
                          className={`badge rounded-pill px-3 py-1 ${getStandingBadge(st.standing)}`}
                          style={{ fontWeight: 600 }}
                        >
                          {st.standing}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-end">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/admin/students/${st.studentId}`);
                          }}
                          className="btn btn-link p-0 text-decoration-none color-blue fw-semibold small"
                        >
                          View →
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-5 muted-color">
                      No students found matching your filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="d-flex justify-content-between align-items-center p-3 px-4 border-top border-card">
            <span className="muted-color small">
              Showing {filteredStudents.length === 0 ? 0 : startIndex + 1}-
              {Math.min(startIndex + itemsPerPage, filteredStudents.length)} of {filteredStudents.length} students.
            </span>
            <div className="d-flex gap-1">
              <button
                className="btn btn-sm bg-page text-color border border-card rounded-2"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                Previous
              </button>
              <button
                className="btn btn-sm bg-page text-color border border-card rounded-2"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Modal: Add New Student */}
        {showAddModal && (
          <div
            className="modal d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1050 }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content bg-card text-color border border-card rounded-4 shadow">
                <div className="modal-header border-bottom border-card px-4 py-3">
                  <div>
                    <h5 className="modal-title font-lora fw-bold mb-0">Add New Student</h5>
                    <small className="muted-color">Register a new student record in Firestore</small>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowAddModal(false)}
                  ></button>
                </div>

                <form onSubmit={handleAddStudent}>
                  <div className="modal-body p-4 d-flex flex-column gap-3">
                    <div>
                      <label className="form-label small fw-semibold">Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Omar Khaled Hassan"
                        className="form-control bg-page text-color border-card rounded-3"
                        value={newStudent.name}
                        onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                      />
                    </div>

                    <div className="row g-3">
                      <div className="col-md-5">
                        <label className="form-label small fw-semibold">Student ID *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. 20250150"
                          className="form-control bg-page text-color border-card rounded-3"
                          value={newStudent.studentId}
                          onChange={(e) => setNewStudent({ ...newStudent, studentId: e.target.value })}
                        />
                      </div>
                      <div className="col-md-7">
                        <label className="form-label small fw-semibold">Personal Email *</label>
                        <input
                          type="email"
                          required
                          placeholder="e.g. omar@example.com"
                          className="form-control bg-page text-color border-card rounded-3"
                          value={newStudent.email}
                          onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-7">
                        <label className="form-label small fw-semibold">Department *</label>
                        <select
                          className="form-select bg-page text-color border-card rounded-3"
                          value={newStudent.department}
                          onChange={(e) => setNewStudent({ ...newStudent, department: e.target.value })}
                        >
                          <option value="Computer Science">Computer Science</option>
                          <option value="Information Systems">Information Systems</option>
                          <option value="Information Technology">Information Technology</option>
                          <option value="Software Engineering">Software Engineering</option>
                        </select>
                      </div>
                      <div className="col-md-5">
                        <label className="form-label small fw-semibold">Academic Year *</label>
                        <select
                          className="form-select bg-page text-color border-card rounded-3"
                          value={newStudent.year}
                          onChange={(e) => setNewStudent({ ...newStudent, year: e.target.value })}
                        >
                          <option value={1}>Year 1</option>
                          <option value={2}>Year 2</option>
                          <option value={3}>Year 3</option>
                          <option value={4}>Year 4</option>
                        </select>
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-4">
                        <label className="form-label small fw-semibold">GPA *</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          max="4"
                          required
                          className="form-control bg-page text-color border-card rounded-3"
                          value={newStudent.cumulativeGpa}
                          onChange={(e) => setNewStudent({ ...newStudent, cumulativeGpa: e.target.value })}
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small fw-semibold">Credits *</label>
                        <input
                          type="number"
                          min="0"
                          max="160"
                          required
                          className="form-control bg-page text-color border-card rounded-3"
                          value={newStudent.creditsEarned}
                          onChange={(e) => setNewStudent({ ...newStudent, creditsEarned: e.target.value })}
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small fw-semibold">Standing</label>
                        <select
                          className="form-select bg-page text-color border-card rounded-3"
                          value={newStudent.standing}
                          onChange={(e) => setNewStudent({ ...newStudent, standing: e.target.value })}
                        >
                          <option value="Good standing">Good standing</option>
                          <option value="Probation">Probation</option>
                          <option value="At risk">At risk</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="modal-footer border-top border-card px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setShowAddModal(false)}
                      className="btn bg-page text-color border border-card rounded-3 px-3 small"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingStudent}
                      className="btn navy text-white rounded-3 px-4 small fw-semibold"
                    >
                      {savingStudent ? 'Saving...' : 'Add Student'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}