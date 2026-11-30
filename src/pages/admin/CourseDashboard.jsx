import React, { useState, useEffect } from 'react';
import { listCourses } from '../../services/courseService';
import Topbar from '../../components/Topbar';

export default function CourseDashboard() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [capacityFilter, setCapacityFilter] = useState('All');

  useEffect(() => {
    async function fetchCourses() {
      try {
        setLoading(true);
        const data = await listCourses({});
        setCourses(data);
      } catch (err) {
        console.error('Error fetching courses:', err);
        setError('Failed to load courses catalog from Firestore.');
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, []);

  // تحويل حقل schedule لنص سواء كان string أو object {day, start, end} أو array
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
    code: String(c.code || c.courseCode || c.id || `CRS-${index + 1}`),
    title: String(c.title || c.name || 'Untitled Course'),
    instructor: String(c.instructor || c.instructorName || 'TBA'),
    credits: Number(c.credits ?? c.creditHours ?? 3),
    enrolled: Number(c.enrolledCount ?? c.enrolled ?? 0),
    capacity: Number(c.capacity ?? c.maxSeats ?? 50),
    schedule: formatSchedule(c.schedule, c.semester),
  }));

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
          <button className="btn navy text-white px-4 py-2 rounded-3 small fw-semibold">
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

      {/* Course Catalog Grid with Enrollment Capacity Progress Bars */}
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
              <div className="col-md-6 col-xl-4" key={course.code}>
                <div className="bg-card border border-card rounded-4 p-4 h-100 d-flex flex-column justify-content-between shadow-sm">
                  <div>
                    {/* Top Badge & Credits */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <span className="badge navy text-white px-3 py-2 rounded-2 fw-semibold">
                        {course.code}
                      </span>
                      <span className={`badge rounded-pill px-3 py-1 ${badgeClass}`}>
                        {label}
                      </span>
                    </div>

                    {/* Title & Instructor */}
                    <h5 className="fw-bold text-color mb-1">{course.title}</h5>
                    <p className="muted-color small mb-3">
                      <i className="bi bi-person me-1"></i> {course.instructor} ·{' '}
                      <strong>{course.credits} Credits</strong>
                    </p>

                    {/* Schedule Info */}
                    <div className="bg-page border border-card rounded-3 p-2 px-3 small muted-color mb-4">
                      <i className="bi bi-clock me-2 color-blue"></i>
                      {course.schedule}
                    </div>
                  </div>

                  {/* Enrollment Capacity Progress Bar */}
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

                    {/* Card Footer Actions */}
                    <div className="d-flex justify-content-between align-items-center pt-2 border-top border-card">
                      <button className="btn btn-link p-0 text-decoration-none color-blue small fw-semibold">
                        View Roster
                      </button>
                      <div className="d-flex gap-2">
                        <button className="btn btn-sm bg-page text-color border border-card rounded-2" title="Edit Course">
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button className="btn btn-sm bg-page text-danger border border-card rounded-2" title="Delete Course">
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
    </div>
    </>
    
  );
  
}