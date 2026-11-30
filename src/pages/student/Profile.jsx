import { useEffect, useState } from 'react';
import Topbar from '../../components/Topbar';
import PageHeader from '../../components/PageHeader';
import InfoCard from '../../components/InfoCard';
import Footer from '../../components/Footer';
import { useAuth } from '../../contexts/AuthContext';
import { getStudent } from '../../services/studentService';
import Loader from '../../components/Loader'

function getInitials(name, fallbackEmail) {
  const source = (name || fallbackEmail || 'ST').trim();
  const parts = source.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function Profile() {
  const { user, role, studentId, loading: authLoading } = useAuth();
  const [student, setStudent] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (authLoading)
         return;

       setPageLoading(true);
       setError('');

      try {
        const studentData = await getStudent(studentId);
        if (!active)
           return;
        setStudent(studentData);
      } catch (err) {
        console.error('Error loading student profile:', err);
        if (active) {
          setError('Could not load profile details from database.');
        }
      } finally {
        if (active) {
          setPageLoading(false);
        }
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [authLoading, studentId]);

  const displayName =
    student?.name ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    'User';

  const collegeEmail =
    student?.collegeEmail ||
    (student?.studentId ? `${student.studentId}@bawwaba.edu` : '-') ;

  const personalEmail =
    student?.email ||
    user?.email ||
    '-';

  const gpaFormatted =
    student?.cumulativeGpa !== undefined && student?.cumulativeGpa !== null
      ? `${Number(student.cumulativeGpa).toFixed(2)}/4.00`
      : '-';

  const creditsFormatted =
    student?.creditsEarned !== undefined && student?.creditsEarned !== null
      ? `${Number(student.creditsEarned)}/120`
      : '-';

  const personalInfo = [
    { label: 'Full name', value: displayName },
    { label: 'Date of birth', value: student?.dateOfBirth || '-' },
    { label: 'College email', value: collegeEmail },
    { label: 'Personal email', value: personalEmail },
    { label: 'Phone number', value: student?.phone || '-' },
    { label: 'Nationality', value: student?.nationality || '-' },
    { label: 'Home address', value: student?.address || '-' }
  ];

  const academicInfo = [
    { label: 'Program', value: student?.program || student?.department || '-' },
    {
      label: 'Academic year',
      value: student?.year ? `Year ${student.year}` : '-'
    },
    { label: 'Current term', value: student?.currentTerm || 'Fall 2026' },
    { label: 'Cumulative GPA', value: gpaFormatted },
    { label: 'Credits earned', value: creditsFormatted },
    { label: 'Academic advisor', value: student?.advisor || '-' }
  ];

  const emergencyInfo = [
    { label: 'Contact name', value: student?.emergencyContact?.name || '-' },
    { label: 'Relationship', value: student?.emergencyContact?.relationship || '-' },
    { label: 'Phone number', value: student?.emergencyContact?.phone || '-' }
  ];

  if (authLoading || pageLoading) {
    return (
      <>
        <Topbar />
        <Loader/>
      </>
    );
  }

  return (
    <>
      <Topbar />
      <div className="flex-grow-1 p-4 bg-page">
        <PageHeader
          subtitle="MY ACADEMIC SPACE / FALL 2026"
          title="My profile"
          description="Your personal details and academic identity, all in one place."
          btnText="Edit personal information"
          btnLink="/student/profile"
          btnIcon="bi bi-pencil"
        />

        {error && (
          <div className="alert alert-warning" role="alert">
            {error}
          </div>
        )}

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
                  {student?.program || student?.department || 'Academic Member'}
                  {student?.year ? ` • Year ${student.year}` : ''}
                  {student?.classYear ? ` • Class of ${student.classYear}` : ''}
                </p>
                <p className="muted-color m-0 small">
                  {student?.studentId ? `Student ID ${student.studentId}` : `-`}
                </p>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2 flex-wrap">
              <span className="badge text-success border border-success px-3 py-2 rounded-pill">
                {student?.status || (role === 'admin' ? 'Admin account' : 'Active student')}
              </span>
              <span className="badge text-success border border-success px-3 py-2 rounded-pill">
                {student?.standing || 'Good standing'}
              </span>
            </div>
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-6">
            <InfoCard
              title="Personal information"
              subtitle="Keep your contact details up to date."
              items={personalInfo}
            />
          </div>

          <div className="col-lg-6">
            <InfoCard
              title="Academic information"
              subtitle="Managed by the Academic Office"
              items={academicInfo}
            />
          </div>
        </div>

        <div className="row g-4 mb-4">
          <div className="col-lg-8">
            <InfoCard
              title="Emergency contact"
              subtitle="Only used by authorized college staff in an emergency."
              items={emergencyInfo}
            />
          </div>

          <div className="col-lg-4">
            <div className="card border shadow-sm p-4 rounded-3 h-100 d-flex flex-column justify-content-center bg-card">
              <div className="bg-page p-4">
                <div className="fw-bold text-color mb-2 d-flex align-items-center gap-2">
                  <i className="bi bi-shield-lock fs-5 color-blue"></i>
                  <span>Your information is protected</span>
                </div>
                <p className="muted-color small mb-0">
                  Academic records can only be changed by authorized administrators. Need a correction? Contact the Academic Office.
                </p>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
}

export default Profile;