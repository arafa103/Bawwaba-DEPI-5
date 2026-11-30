import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Topbar from '../../components/Topbar';
import { getStudent, listStudents } from '../../services/studentService';

function getInitials(name, fallbackEmail) {
  const source = (name || fallbackEmail || 'ST').trim();
  const parts = source.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

// بديل InfoCard مدمج داخل الصفحة بنفس التصميم
function ProfileSectionCard({ title, subtitle, items }) {
  return (
    <div className="card border shadow-sm p-4 rounded-3 h-100 bg-card border-card">
      <div className="mb-3 pb-2 border-bottom border-card">
        <h5 className="fw-bold text-color mb-1">{title}</h5>
        {subtitle && <p className="muted-color small mb-0">{subtitle}</p>}
      </div>
      <div className="d-flex flex-column gap-3">
        {items.map((item, index) => (
          <div
            key={index}
            className="d-flex justify-content-between align-items-center border-bottom border-card pb-2 small"
          >
            <span className="muted-color">{item.label}</span>
            <span className="fw-semibold text-color text-end">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function StudentDetail() {
  const { studentId } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadStudentProfile() {
      setPageLoading(true);
      setError('');

      try {
        let studentData = await getStudent(studentId);

        if (!studentData) {
          const byStringId = await listStudents({ studentId: String(studentId) });
          if (byStringId.length > 0) {
            studentData = byStringId[0];
          } else if (!isNaN(Number(studentId))) {
            const byNumId = await listStudents({ studentId: Number(studentId) });
            if (byNumId.length > 0) {
              studentData = byNumId[0];
            }
          }
        }

        if (!active) return;
        setStudent(studentData);
      } catch (err) {
        console.error('Error loading student detail:', err);
        if (active) {
          setError('Could not load student details from database.');
        }
      } finally {
        if (active) {
          setPageLoading(false);
        }
      }
    }

    loadStudentProfile();
    return () => {
      active = false;
    };
  }, [studentId]);

  if (pageLoading) {
    return (
      <>
        <Topbar />
        <div className="flex-grow-1 p-5 bg-page d-flex justify-content-center align-items-center min-vh-100">
          <div className="text-center muted-color">
            <div className="spinner-border color-blue mb-2"></div>
            <p className="mb-0">Loading student profile...</p>
          </div>
        </div>
      </>
    );
  }

  if (!student) {
    return (
      <>
        <Topbar />
        <div className="flex-grow-1 p-4 bg-page min-vh-100">
          <div className="card border shadow-sm p-5 rounded-3 bg-card border-card text-center">
            <h4 className="fw-bold text-color mb-2">Student Not Found</h4>
            <p className="muted-color small mb-4">
              No student record matches ID <strong>{studentId}</strong> in database.
            </p>
            <div>
              <button
                onClick={() => navigate('/admin/students')}
                className="btn navy text-white px-4 py-2 rounded-3 small fw-semibold"
              >
                ← Back to directory
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // نفس الحقول والتنسيق من Firebase بالظبط
  const displayName = student?.name || '-';

  const collegeEmail =
    student?.collegeEmail ||
    (student?.studentId ? `${student.studentId}@bawwaba.edu` : '-');

  const personalEmail = student?.email || '-';

  const gpaFormatted =
    student?.cumulativeGpa !== undefined && student?.cumulativeGpa !== null
      ? `${Number(student.cumulativeGpa).toFixed(2)}/4.00`
      : student?.cgpa !== undefined && student?.cgpa !== null
      ? `${Number(student.cgpa).toFixed(2)}/4.00`
      : '-';

  const creditsFormatted =
    student?.creditsEarned !== undefined && student?.creditsEarned !== null
      ? `${Number(student.creditsEarned)}/120`
      : student?.completedCredits !== undefined && student?.completedCredits !== null
      ? `${Number(student.completedCredits)}/120`
      : '-';

  const personalInfo = [
    { label: 'Full name', value: displayName },
    { label: 'Date of birth', value: student?.dateOfBirth || '-' },
    { label: 'College email', value: collegeEmail },
    { label: 'Personal email', value: personalEmail },
    { label: 'Phone number', value: student?.phone || '-' },
    { label: 'Nationality', value: student?.nationality || '-' },
    { label: 'Home address', value: student?.address || '-' },
  ];

  const academicInfo = [
    { label: 'Program', value: student?.program || student?.department || '-' },
    {
      label: 'Academic year',
      value: student?.year ? `Year ${String(student.year).replace(/\D/g, '') || student.year}` : '-',
    },
    { label: 'Current term', value: student?.currentTerm || 'Fall 2026' || '-' },
    { label: 'Cumulative GPA', value: gpaFormatted },
    { label: 'Credits earned', value: creditsFormatted },
    { label: 'Academic advisor', value: student?.advisor || '-' },
  ];

  const emergencyInfo = [
    { label: 'Contact name', value: student?.emergencyContact?.name || '-' },
    { label: 'Relationship', value: student?.emergencyContact?.relationship || '-' },
    { label: 'Phone number', value: student?.emergencyContact?.phone || '-' },
  ];

  return (
    <>
      <Topbar />
      <div className="flex-grow-1 p-4 bg-page min-vh-100">
        
        {/* Top Header + Back Button */}
        <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
          <div>
            <p
              className="color-blue fw-bold text-uppercase mb-1"
              style={{ fontSize: '0.75rem', letterSpacing: '0.08em' }}
            >
              ADMINISTRATION / STUDENT DIRECTORY
            </p>
            <h1 className="font-lora fw-normal text-color mb-1">Student profile</h1>
            <p className="muted-color small mb-0">
              Personal details and academic identity from student record.
            </p>
          </div>
          <button
            onClick={() => navigate('/admin/students')}
            className="btn bg-card text-color border border-card px-3 py-2 rounded-3 small fw-semibold"
          >
            ← Back to directory
          </button>
        </div>

        {error && (
          <div className="alert alert-warning" role="alert">
            {error}
          </div>
        )}

        {/* Student Identity Banner Card */}
        <div className="card border shadow-sm p-4 mb-4 rounded-3 bg-card border-card">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
            <div className="d-flex align-items-center gap-3">
              <div
                className="rounded-circle d-flex justify-content-center align-items-center fw-bold text-white fs-4 bg-dif-card"
                style={{ width: '56px', height: '56px' }}
              >
                {getInitials(displayName, personalEmail)}
              </div>
              <div>
                <h4 className="fw-bold m-0 text-color">{displayName}</h4>
                <p className="muted-color m-0 small">
                  {student?.program || student?.department || '-'}
                  {student?.year ? ` • Year ${String(student.year).replace(/\D/g, '') || student.year}` : ''}
                  {student?.classYear ? ` • Class of ${student.classYear}` : ''}
                </p>
                <p className="muted-color m-0 small">
                  {student?.studentId ? `Student ID ${student.studentId}` : '-'}
                </p>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              {student?.status && (
                <span className="badge text-success border border-success px-3 py-2 rounded-pill">
                  {student.status}
                </span>
              )}
              {student?.standing && (
                <span className="badge text-success border border-success px-3 py-2 rounded-pill">
                  {student.standing}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Personal & Academic Info Cards */}
        <div className="row g-4 mb-4">
          <div className="col-lg-6">
            <ProfileSectionCard
              title="Personal information"
              subtitle="Student contact and demographic details."
              items={personalInfo}
            />
          </div>

          <div className="col-lg-6">
            <ProfileSectionCard
              title="Academic information"
              subtitle="Managed by the Academic Office"
              items={academicInfo}
            />
          </div>
        </div>

        {/* Emergency Contact Card */}
        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <ProfileSectionCard
              title="Emergency contact"
              subtitle="Only used by authorized college staff in an emergency."
              items={emergencyInfo}
            />
          </div>

          <div className="col-lg-4">
            <div className="card border shadow-sm p-4 rounded-3 h-100 d-flex flex-column justify-content-center bg-card border-card">
              <div className="bg-page p-4 rounded-3">
                <div className="fw-bold text-color mb-2 d-flex align-items-center gap-2">
                  <i className="bi bi-shield-lock fs-5 color-blue"></i>
                  <span>Administrative View</span>
                </div>
                <p className="muted-color small mb-0">
                  Displaying live student profile record directly from Firebase Firestore.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}