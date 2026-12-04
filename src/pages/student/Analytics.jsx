import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getStudent } from '../../services/studentService';
import { calculateTermGpa } from '../../utils/gpa';
import Topbar from '../../components/Topbar';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import Footer from '../../components/Footer';
import Loader from '../../components/Loader';
import ErrorBox from '../../components/ErrorBox';
import EmptyState from '../../components/EmptyState';
import GpaTrendChart from '../../components/GpaTrendChart'

function Analytics() {
  const { user, studentId, loading: authLoading } = useAuth();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (authLoading) return;

    async function loadData() {
      setLoading(true);
      setError(null);
      try {
        if (!studentId) {
          setLoading(false);
          return;
        }

        const studentDoc = await getStudent(String(studentId));
        setStudent(studentDoc);
      } catch (err) {
        console.error('Error loading Analytics:', err);
        setError(err?.message || 'Failed to load academic analytics.');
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

  if (error) {
    return (
      <>
        <Topbar />
        <div className="flex-grow-1 p-4 bg-page">
          <ErrorBox message={error} />
        </div>
      </>
    );
  }

  if (!student) {
    return (
      <>
        <Topbar />
        <div className="flex-grow-1 p-4 bg-page">
          <EmptyState message="No academic analytics data found for this student." />
        </div>
      </>
    );
  }

  const name = student?.name || user?.displayName || 'Student';
  const department = student?.department || student?.program || 'Computer Science';
  const year = student?.year ? `Year ${student.year}` : 'Year 2';

  const cumulativeGpa = Number(student?.cumulativeGpa) || 0;
  const credits = Number(student?.creditsEarned) || 0;
  const results = Array.isArray(student?.results) ? student.results : [];

  let springGpa = cumulativeGpa;
  let fallGpa = cumulativeGpa;
  try {
    springGpa = calculateTermGpa(results, 'Spring 2026');
    fallGpa = calculateTermGpa(results, 'Fall 2025');
  } catch (err) {
    console.error('Term GPA calculation error:', err);
  }

  const diff = springGpa - fallGpa;
  const improvementText = `${diff >= 0 ? '+' : ''}${diff.toFixed(2)}`;

  return (
    <>
      <Topbar />
      <div className="flex-grow-1 p-4 bg-page">
        <PageHeader
          subtitle="MY ACADEMIC SPACE / FALL 2026"
          title="The bigger picture."
          description={`Understand your progress, ${name.split(' ')[0]}, and plan what's next.`}
          btnText="Export report"
          btnLink="/"
          btnIcon="bi bi-download"
        />

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
          <div className="d-flex gap-2 flex-wrap fs-5">
            <span className="badge bg-card text-color border border-card px-2 py-2 fw-bold">
              <i className="bi bi-chevron-down"></i> All completed semesters
            </span>
            <span className="badge bg-card text-color border border-card px-2 py-2 fw-bold">
              <i className="bi bi-chevron-down"></i> {department} • {year}
            </span>
          </div>
          <small className="muted-color">Based on published final results</small>
        </div>

        <div className="row g-3 mb-4">
          <StatCard
            title="CUMULATIVE GPA"
            value={cumulativeGpa.toFixed(2)}
            subtitle={`ID: ${studentId || '-'}`}
            icon="bi-award"
            isPrimary="true"
          />
          <StatCard
            title="SEMESTER IMPROVEMENT"
            value={improvementText}
            subtitle="Fall 2025 → Spring 2026"
            icon="bi-graph-up-arrow"
          />
          <StatCard
            title="EARNED CREDITS"
            value={credits}
            subtitle="Completed credits"
            icon="bi-check-circle"
          />
        </div>


        <div className="card border shadow-sm p-4 rounded-3 bg-card border-card mb-4">
          <h5 className="fw-bold m-0 text-color">GPA trajectory</h5>
          <small className="muted-color d-block mb-3">
            Semester performance
          </small>
          <GpaTrendChart results={results} />
        </div>



        <Footer />
      </div>
    </>
  );
}

export default Analytics;