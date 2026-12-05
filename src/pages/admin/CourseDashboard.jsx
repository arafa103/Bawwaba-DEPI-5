import React, { useState, useEffect } from 'react';
import Topbar from '../../components/Topbar';
import {
  listCourses,
  createCourse,
  updateCourse,
  deleteCourse,
} from '../../services/courseService';
import { db } from '../../config/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';

export default function CourseDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [capacityFilter, setCapacityFilter] = useState('All');

  // حالات نافذة الإضافة والتعديل (Create / Edit Modal)
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    instructor: '',
    credits: 3,
    capacity: 45,
    enrolled: 0,
    schedule: '',
  });

  // حالات نافذة عرض طلاب المادة (View Roster Modal)
  const [rosterModal, setRosterModal] = useState({
    open: false,
    course: null,
    students: [],
    loading: false,
  });

  // جلب المواد من Firestore
  const fetchCourses = async () => {
    try {
      setLoading(true);
      const data = await listCourses([]);
      setCourses(data);
    } catch (err) {
      console.error('Error fetching courses:', err);
      setError('Failed to load courses catalog from Firestore.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  // تحويل حقل schedule لنص مقروء
  const formatSchedule = (schedule, semester) => {
    if (!schedule) return semester || 'Fall 2026';
    if (typeof schedule === 'string') return schedule;
    if (Array.isArray(schedule)) {
      return schedule
        .map((slot) =>
          typeof slot === 'object' && slot !== null
            ? `${slot.day || ''} ${slot.start || ''}${slot.end ? ` - ${slot.end}` : ''}`.trim()
            : String(slot)
        )
        .join(' | ');
    }
    if (typeof schedule === 'object') {
      const { day = '', start = '', end = '' } = schedule;
      const timeRange = start && end ? `${start} - ${end}` : start || end;
      return [day, timeRange].filter(Boolean).join(' · ') || semester || 'Fall 2026';
    }
    return String(schedule);
  };

  const normalizedCourses = courses.map((c, index) => ({
    docId: c.docId || c.id || c.code,
    code: String(c.code || c.courseCode || c.id || `CRS-${index + 1}`),
    title: String(c.title || c.name || 'Untitled Course'),
    instructor: String(c.instructor || c.instructorName || 'TBA'),
    credits: Number(c.credits ?? c.creditHours ?? 3),
    enrolled: Number(c.enrolledCount ?? c.enrolled ?? 0),
    capacity: Number(c.capacity ?? c.maxSeats ?? 50),
    schedule: formatSchedule(c.schedule, c.semester),
  }));

  // فتح فورم إضافة مادة جديدة
  const handleOpenCreate = () => {
    setEditingCourse(null);
    setFormData({
      code: '',
      title: '',
      instructor: '',
      credits: 3,
      capacity: 45,
      enrolled: 0,
      schedule: 'Sun 10:00 - 11:30 | Tue 10:00 - 11:30',
    });
    setShowModal(true);
  };

  // فتح فورم تعديل مادة موجودة
  const handleOpenEdit = (course) => {
    setEditingCourse(course);
    setFormData({
      code: course.code,
      title: course.title,
      instructor: course.instructor,
      credits: course.credits,
      capacity: course.capacity,
      enrolled: course.enrolled,
      schedule: course.schedule,
    });
    setShowModal(true);
  };

  // حفظ المادة (Create أو Update) في Firestore
  const handleSaveCourse = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        code: formData.code.trim().toUpperCase(),
        title: formData.title.trim(),
        instructor: formData.instructor.trim(),
        credits: Number(formData.credits),
        capacity: Number(formData.capacity),
        enrolled: Number(formData.enrolled),
        schedule: formData.schedule.trim(),
        semester: 'Fall 2026',
      };

      if (editingCourse) {
        await updateCourse(editingCourse.docId, payload);
      } else {
        await createCourse(payload);
      }

      setShowModal(false);
      await fetchCourses();
    } catch (err) {
      console.error('Error saving course:', err);
      alert('Failed to save course. Check Firestore permissions or console.');
    } finally {
      setSaving(false);
    }
  };

  // حذف مادة من Firestore
  const handleDeleteCourse = async (course) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${course.code} - ${course.title}"?`
    );
    if (!confirmed) return;

    try {
      await deleteCourse(course.docId);
      setCourses((prev) => prev.filter((c) => (c.docId || c.id || c.code) !== course.docId));
    } catch (err) {
      console.error('Error deleting course:', err);
      alert('Failed to delete course.');
    }
  };

  // عرض الطلاب المسجلين في المادة (View Roster)
  const handleViewRoster = async (course) => {
    setRosterModal({ open: true, course, students: [], loading: true });
    try {
      const enrollmentsRef = collection(db, 'enrollments');
      const possibleCourseIds = [...new Set([course.docId, course.code, course.code.toLowerCase()])];
      let studentIds = [];

      for (const cId of possibleCourseIds) {
        const q = query(enrollmentsRef, where('courseId', '==', cId));
        const snap = await getDocs(q);
        if (!snap.empty) {
          studentIds = snap.docs.map((d) => d.data().studentId).filter(Boolean);
          break;
        }
      }

      setRosterModal({
        open: true,
        course,
        students: [...new Set(studentIds)],
        loading: false,
      });
    } catch (err) {
      console.error('Error fetching roster:', err);
      setRosterModal({ open: true, course, students: [], loading: false });
    }
  };

  const filteredCourses = normalizedCourses.filter((course) => {
    const matchesSearch =
      course.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchQuery.toLowerCase());

    const ratio = course.capacity > 0 ? course.enrolled / course.capacity : 0;
    if (capacityFilter === 'Full') return matchesSearch && ratio >= 1;
    if (capacityFilter === 'NearFull') return matchesSearch && ratio >= 0.85 && ratio < 1;
    if (capacityFilter === 'Available') return matchesSearch && ratio < 0.85;
    return matchesSearch;
  });

  const getCapacityStatus = (enrolled, capacity) => {
    const percent = capacity > 0 ? Math.min(100, Math.round((enrolled / capacity) * 100)) : 0;
    if (percent >= 100) {
      return { percent, barClass: 'bg-danger', badgeClass: 'bg-danger-subtle text-danger', label: 'Full' };
    }
    if (percent >= 85) {
      return { percent, barClass: 'bg-warning', badgeClass: 'bg-warning-subtle text-warning', label: 'Almost Full' };
    }
    return { percent, barClass: 'active-blue', badgeClass: 'bg-success-subtle text-success', label: 'Open' };
  };

  const totalSeats = normalizedCourses.reduce((acc, c) => acc + c.capacity, 0);
  const totalEnrolled = normalizedCourses.reduce((acc, c) => acc + c.enrolled, 0);
  const overallOccupancy = totalSeats > 0 ? Math.round((totalEnrolled / totalSeats) * 100) : 0;

  return (
    <>
      <Topbar />
      <div className="container-fluid bg-page text-color min-vh-100 p-4 p-md-5">
        
        {/* Header */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
          <div>
            <p className="color-blue fw-bold text-uppercase mb-1" style={{ fontSize: '0.75rem', letterSpacing: '0.08em' }}>
              ADMINISTRATION · FALL 2026 CATALOG
            </p>
            <h1 className="font-lora fw-normal text-color mb-1">Course Management</h1>
            <p className="muted-color small mb-0">
              Configure semester offerings, seat capacities, and monitor live registration load.
            </p>
          </div>
          <div>
            <button
              type="button"
              onClick={handleOpenCreate}
              className="btn navy text-white px-4 py-2 rounded-3 small fw-semibold"
            >
              <i className="bi bi-plus-lg me-2"></i>Create New Course
            </button>
          </div>
        </div>

        {/* Overview Strip */}
        <div className="row g-3 mb-4">
          <div className="col-md-4">
            <div className="bg-card border border-card rounded-4 p-3 px-4 d-flex justify-content-between align-items-center shadow-sm">
              <div>
                <span className="muted-color small d-block">Fall 2026 Offerings</span>
                <h3 className="font-lora fw-bold text-color mb-0">
                  {loading ? '...' : `${normalizedCourses.length} Courses`}
                </h3>
              </div>
              <i className="bi bi-journal-bookmark-fill color-blue fs-3"></i>
            </div>
          </div>
          <div className="col-md-4">
            <div className="bg-card border border-card rounded-4 p-3 px-4 d-flex justify-content-between align-items-center shadow-sm">
              <div>
                <span className="muted-color small d-block">Total Seat Utilization</span>
                <h3 className="font-lora fw-bold text-color mb-0">
                  {loading ? '...' : `${totalEnrolled} / ${totalSeats} Seats`}
                </h3>
              </div>
              <i className="bi bi-pie-chart-fill color-blue fs-3"></i>
            </div>
          </div>
          <div className="col-md-4">
            <div className="bg-dif-card dif-card-color rounded-4 p-3 px-4 d-flex justify-content-between align-items-center shadow-sm">
              <div>
                <span className="small d-block opacity-75">Overall Occupancy</span>
                <h3 className="font-lora fw-bold mb-0">
                  {loading ? '...' : `${overallOccupancy}% Filled`}
                </h3>
              </div>
              <i className="bi bi-bar-chart-line-fill fs-3 opacity-75"></i>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert alert-danger rounded-3 small mb-4" role="alert">
            {error}
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="bg-card border border-card rounded-4 p-3 mb-4 shadow-sm">
          <div className="row g-3 align-items-center">
            <div className="col-md-6">
              <div className="position-relative">
                <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 muted-color"></i>
                <input
                  type="text"
                  className="form-control bg-page text-color border-card ps-5 rounded-3"
                  placeholder="Search by course code, title, or instructor..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
            <div className="col-md-6 d-flex flex-wrap gap-2 justify-content-md-end">
              {['All', 'Available', 'NearFull', 'Full'].map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setCapacityFilter(status)}
                  className={`btn btn-sm px-3 py-2 rounded-3 fw-semibold border ${
                    capacityFilter === status
                      ? 'navy text-white border-0'
                      : 'bg-page text-color border-card'
                  }`}
                >
                  {status === 'NearFull' ? 'Almost Full (≥85%)' : status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Course Catalog Grid */}
        {loading ? (
          <div className="text-center py-5 muted-color">
            <div className="spinner-border color-blue mb-2" role="status"></div>
            <p className="mb-0">Loading Fall 2026 courses from Firestore...</p>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="bg-card border border-card rounded-4 p-5 text-center muted-color shadow-sm">
            No courses found matching your filter criteria.
          </div>
        ) : (
          <div className="row g-4">
            {filteredCourses.map((course) => {
              const { percent, barClass, badgeClass, label } = getCapacityStatus(
                course.enrolled,
                course.capacity
              );

              return (
                <div className="col-md-6 col-xl-4" key={course.docId}>
                  <div className="bg-card border border-card rounded-4 p-4 h-100 d-flex flex-column justify-content-between shadow-sm">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-3">
                        <span className="badge navy text-white px-3 py-2 rounded-2 fw-semibold">
                          {course.code}
                        </span>
                        <span className={`badge rounded-pill px-3 py-1 ${badgeClass}`}>
                          {label}
                        </span>
                      </div>

                      <h5 className="fw-bold text-color mb-1">{course.title}</h5>
                      <p className="muted-color small mb-3">
                        <i className="bi bi-person me-1"></i> {course.instructor} ·{' '}
                        <strong>{course.credits} Credits</strong>
                      </p>

                      <div className="bg-page border border-card rounded-3 p-2 px-3 small muted-color mb-4">
                        <i className="bi bi-clock me-2 color-blue"></i>
                        {course.schedule}
                      </div>
                    </div>

                    <div>
                      <div className="d-flex justify-content-between align-items-center small mb-1">
                        <span className="muted-color fw-semibold">Enrollment Capacity</span>
                        <span className="fw-bold text-color">
                          {course.enrolled} / {course.capacity}{' '}
                          <span className="muted-color fw-normal">({percent}%)</span>
                        </span>
                      </div>

                      <div
                        className="progress bg-page border border-card rounded-pill mb-3"
                        style={{ height: '10px' }}
                      >
                        <div
                          className={`progress-bar rounded-pill ${barClass}`}
                          role="progressbar"
                          style={{ width: `${percent}%` }}
                          aria-valuenow={course.enrolled}
                          aria-valuemin="0"
                          aria-valuemax={course.capacity}
                        ></div>
                      </div>

                      {/* Action Buttons */}
                      <div className="d-flex justify-content-between align-items-center pt-2 border-top border-card">
                        <button
                          type="button"
                          onClick={() => handleViewRoster(course)}
                          className="btn btn-link p-0 text-decoration-none color-blue small fw-semibold"
                        >
                          View Roster
                        </button>
                        <div className="d-flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(course)}
                            className="btn btn-sm bg-page text-color border border-card rounded-2"
                            title="Edit Course"
                          >
                            <i className="bi bi-pencil"></i>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCourse(course)}
                            className="btn btn-sm bg-page text-danger border border-card rounded-2"
                            title="Delete Course"
                          >
                            <i className="bi bi-trash"></i>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal: Create / Edit Course */}
        {showModal && (
          <div
            className="modal d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1050 }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content bg-card text-color border border-card rounded-4 shadow">
                <div className="modal-header border-bottom border-card px-4 py-3">
                  <div>
                    <h5 className="modal-title font-lora fw-bold mb-0">
                      {editingCourse ? `Edit Course (${editingCourse.code})` : 'Create New Course'}
                    </h5>
                    <small className="muted-color">Fall 2026 Semester Catalog</small>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setShowModal(false)}
                  ></button>
                </div>

                <form onSubmit={handleSaveCourse}>
                  <div className="modal-body p-4 d-flex flex-column gap-3">
                    <div className="row g-3">
                      <div className="col-md-5">
                        <label className="form-label small fw-semibold">Course Code *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. CS310"
                          className="form-control bg-page text-color border-card rounded-3"
                          value={formData.code}
                          onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                        />
                      </div>
                      <div className="col-md-7">
                        <label className="form-label small fw-semibold">Instructor *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Dr. Ahmed Samir"
                          className="form-control bg-page text-color border-card rounded-3"
                          value={formData.instructor}
                          onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label small fw-semibold">Course Title *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Artificial Intelligence"
                        className="form-control bg-page text-color border-card rounded-3"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      />
                    </div>

                    <div className="row g-3">
                      <div className="col-4">
                        <label className="form-label small fw-semibold">Credits *</label>
                        <input
                          type="number"
                          min="1"
                          max="6"
                          required
                          className="form-control bg-page text-color border-card rounded-3"
                          value={formData.credits}
                          onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small fw-semibold">Capacity *</label>
                        <input
                          type="number"
                          min="1"
                          max="200"
                          required
                          className="form-control bg-page text-color border-card rounded-3"
                          value={formData.capacity}
                          onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                        />
                      </div>
                      <div className="col-4">
                        <label className="form-label small fw-semibold">Enrolled</label>
                        <input
                          type="number"
                          min="0"
                          max={formData.capacity}
                          className="form-control bg-page text-color border-card rounded-3"
                          value={formData.enrolled}
                          onChange={(e) => setFormData({ ...formData, enrolled: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label small fw-semibold">Schedule *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Sun 10:00 - 11:30 | Tue 10:00 - 11:30"
                        className="form-control bg-page text-color border-card rounded-3"
                        value={formData.schedule}
                        onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="modal-footer border-top border-card px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="btn bg-page text-color border border-card rounded-3 px-3 small"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="btn navy text-white rounded-3 px-4 small fw-semibold"
                    >
                      {saving ? 'Saving...' : editingCourse ? 'Save Changes' : 'Create Course'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Modal: View Roster */}
        {rosterModal.open && (
          <div
            className="modal d-block"
            style={{ backgroundColor: 'rgba(0,0,0,0.55)', zIndex: 1050 }}
          >
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content bg-card text-color border border-card rounded-4 shadow">
                <div className="modal-header border-bottom border-card px-4 py-3">
                  <div>
                    <h5 className="modal-title font-lora fw-bold mb-0">
                      {rosterModal.course?.code} · Course Roster
                    </h5>
                    <small className="muted-color">{rosterModal.course?.title}</small>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setRosterModal({ open: false, course: null, students: [], loading: false })}
                  ></button>
                </div>

                <div className="modal-body p-4">
                  {rosterModal.loading ? (
                    <div className="text-center py-3 muted-color">
                      <div className="spinner-border spinner-border-sm color-blue me-2"></div>
                      Loading enrolled students...
                    </div>
                  ) : rosterModal.students.length > 0 ? (
                    <ul className="list-group list-group-flush">
                      {rosterModal.students.map((sId, idx) => (
                        <li
                          key={idx}
                          className="list-group-item bg-card text-color border-card d-flex justify-content-between align-items-center px-0"
                        >
                          <span className="fw-semibold">Student ID: {sId}</span>
                          <span className="badge bg-success-subtle text-success rounded-pill">
                            Enrolled
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="muted-color small mb-0 text-center py-3">
                      No individual enrollment records linked in Firestore for this course yet (Total count: {rosterModal.course?.enrolled}).
                    </p>
                  )}
                </div>

                <div className="modal-footer border-top border-card px-4 py-3">
                  <button
                    type="button"
                    onClick={() => setRosterModal({ open: false, course: null, students: [], loading: false })}
                    className="btn navy text-white rounded-3 px-4 small"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}