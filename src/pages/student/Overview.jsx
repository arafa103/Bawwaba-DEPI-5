import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useAuth } from '../../contexts/AuthContext';
import { getStudent } from '../../services/studentService';
import { getCourse } from '../../services/courseService';
import {
  calculateTermGpa,
  getCompletedSemestersCount,
} from '../../utils/gpa';
import Topbar from '../../components/Topbar';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import Footer from '../../components/Footer';
import Loader from '../../components/Loader';

const TOTAL_PROGRAM_CREDITS = 120;

function Overview() {
  const { user, studentId, loading: authLoading } = useAuth();
  const [student, setStudent] = useState(null);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    async function loadData() {
      setLoading(true);
      try {
        if (!studentId) return;

        const studentData = await getStudent(String(studentId));
        setStudent(studentData);

        const q = query(
          collection(db, 'enrollments'),
          where('studentId', '==', String(studentId))
        );
        const snap = await getDocs(q);
        const courseIds = snap.docs.map((doc) => doc.data().courseId).filter(Boolean);

        
        const courses = [];

        for (const id of courseIds) {
          const courseData = await getCourse(String(id));
          courses.push({ id, ...courseData });
        }

        setEnrolledCourses(courses);
      } catch (err) {
        console.error('Error loading Overview:', err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [authLoading, studentId]);

  if (authLoading || loading) {
    return (
      <>
        <Topbar />
        <Loader />
      </>
    );
  }

  const fullName = student?.name || user?.displayName || 'Student';
  const firstName = fullName.split(' ')[0];
  const activeStudentId = student?.studentId || studentId || '-';
  const program = student?.department || student?.program || 'Computer Science';
  const yearText = student?.year ? ` • Year ${student.year}` : '';

  const results = Array.isArray(student?.results) ? student.results : [];

  const cumulativeGpa = Number(student?.cumulativeGpa) || 0;
  const earnedCredits = Number(student?.creditsEarned) || 0;
  const completedSemesters = getCompletedSemestersCount(results);

  const allTerms = [...new Set(results.map((r) => r.term).filter(Boolean))];
  const lastTerm = allTerms[allTerms.length - 1] || 'Spring 2026';

  let lastTermGpa = cumulativeGpa;
  if (results.length > 0) {
    try {
      lastTermGpa = calculateTermGpa(results, lastTerm);
    } catch {
      lastTermGpa = cumulativeGpa;
    }
  }

  const degreeProgress = Math.min(
    100,
    Math.round((earnedCredits / TOTAL_PROGRAM_CREDITS) * 100)
  );
  const currentEnrolledCredits = enrolledCourses.reduce(
    (sum, c) => sum + Number(c.credits || 0),
    0
  );

  return (
    <>
      <Topbar />

      <div className="flex-grow-1 p-4 bg-page">
        <PageHeader
          subtitle="My Academic Space / Fall 2026"
          title="A clear view of your next chapter."
          description={`Welcome back, ${firstName}. Here's where you stand this semester.`}
          btnText="View academic record"
          btnLink="/student/record"
          btnIcon="bi bi-arrow-up-right"
        />

        <div className="card border shadow-sm p-3 mb-4 rounded-3 bg-card border-card">
          <div className="d-flex justify-content-between align-items-center gap-3 flex-wrap">
            <div className="d-flex align-items-center gap-3 flex-wrap">
              <h5 className="m-0 fw-bold text-color">{fullName}</h5>
              <span className="muted-color">|</span>
              <span className="fs-7 muted-color">{activeStudentId}</span>
              <span className="fs-7 muted-color">
                {program}
                {yearText}
              </span>
            </div>
            <span className="badge text-success border border-success px-3 py-2 rounded-pill">
              {student?.status || 'Good standing'}
            </span>
          </div>
        </div>

        <div className="row g-3 mb-4">
          <StatCard
            title="Cumulative GPA"
            value={cumulativeGpa.toFixed(2)}
            subtitle={`Out of 4.00 • ${earnedCredits} earned credits`}
            icon="bi-mortarboard"
            isPrimary={true}
          />

          <StatCard
            title="Last semester GPA"
            value={Number(lastTermGpa).toFixed(2)}
            subtitle={lastTerm}
            icon="bi-graph-up-arrow"
          />

          <StatCard
            title="Degree progress"
            value={`${degreeProgress}%`}
            subtitle={`${earnedCredits} of ${TOTAL_PROGRAM_CREDITS} credits completed`}
            icon="bi-clock-history"
          />

          <StatCard
            title="Current enrollment"
            value={`${currentEnrolledCredits} credits`}
            subtitle={`${enrolledCourses.length} courses · Fall 2026`}
            icon="bi-book"
          />
        </div>

        <div className="card border shadow-sm p-4 mb-4 rounded-3 bg-card border-card">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 className="fw-bold m-0 text-color">Your performance, over time</h5>
              <small className="muted-color">
                {completedSemesters} completed semesters • 4.00 GPA scale
              </small>
            </div>
            <Link
              to="/student/analytics"
              className="text-decoration-none fw-semibold fs-7 color-blue"
            >
              Explore analytics <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          <div className="py-5 text-center border rounded my-2 bg-page border-card">
            <div className="fs-6 mb-2 muted-color">
              Cumulative GPA: <strong className="text-color">{cumulativeGpa.toFixed(2)}</strong> / 4.00 •
              Latest ({lastTerm}): <strong className="text-color">{Number(lastTermGpa).toFixed(2)}</strong>
            </div>
          </div>
        </div>

        <div className="card border shadow-sm p-4 rounded-3 bg-card border-card">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <h5 className="fw-bold m-0 text-color">Current courses</h5>
              <p className="muted-color mb-0">
                Fall 2026 • {enrolledCourses.length} enrolled courses •{' '}
                {currentEnrolledCredits} credit hours
              </p>
            </div>
            <Link
              to="/student/courses"
              className="text-decoration-none fw-semibold fs-6 color-blue"
            >
              Open schedule <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          <div className="table-responsive thead-style">
            <table className="table align-middle mb-2">
              <thead className="fs-6">
                <tr>
                  <th>COURSE</th>
                  <th>INSTRUCTOR</th>
                  <th>CREDITS</th>
                  <th>STATUS</th>
                </tr>
              </thead>
              <tbody className="fs-6">
                {enrolledCourses.length > 0 ? (
                  enrolledCourses.map((course) => (
                    <tr key={course.id}>
                      <td>
                        <span>{course.code || course.id}</span>
                        <br />
                        {course.title || '-'}
                      </td>
                      <td>{course.instructor || '-'}</td>
                      <td>{course.credits ?? 3}</td>
                      <td>
                        <span className="badge border rounded-pill text-color px-3 py-2">
                          {course.status || 'In progress'}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="text-center muted-color py-4">
                      No enrolled courses found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="muted-color mb-0">
            Fall grades will appear after final results are published.
          </p>
        </div>

        <Footer />
      </div>
    </>
  );
}

export default Overview;