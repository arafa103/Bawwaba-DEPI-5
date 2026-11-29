import Topbar from '../../components/Topbar';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import Footer from '../../components/Footer';

function Analytics() {
  // بيانات جدول ترتيب الدفعة مطابقة للتصميم
  const rankings = [
    { rank: "09", name: "Mariam Adel", credits: 30, gpa: "3.80", isMe: false },
    { rank: "10", name: "Omar Tarek", credits: 30, gpa: "3.80", isMe: false },
    { rank: "11", name: "Salma Ibrahim", credits: 30, gpa: "3.70", isMe: false },
    { rank: "12", name: "Ahmed Mostafa", credits: 30, gpa: "3.70", isMe: true },
    { rank: "13", name: "Youssef Hassan", credits: 30, gpa: "3.60", isMe: false },
  ];

  return (
    <>
      <Topbar />
      <div className="flex-grow-1 p-4 bg-page">

        {/* 1. هيدر الصفحة (بدون Export report لأنه ملغي في الخطة) */}
        <PageHeader
          subtitle="MY ACADEMIC SPACE / FALL 2026"
          title="The bigger picture."
          description="Understand your progress, discover your strengths, and plan what's next."
          btnText="Export report"
          btnLink="/"
          btnIcon="bi bi-download"
        />

        {/* شريط الفلاتر الثابت للعرض فقط (Static) */}
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
          <div className="d-flex gap-2 flex-wrap fs-5">
            <span className="badge bg-card text-color border border-card px-2 py-2 fw-bold">
             <i className="bi bi-chevron-down"></i> All completed semesters
            </span>
            <span className="badge bg-card text-color border border-card px-2 py-2 fw-bold">
             <i className="bi bi-chevron-down"></i> Computer Science • Year 2
            </span>
          </div>
          <small className="muted-color">Based on published final results</small>
        </div>

        {/* 2. الـ 4 كروت الإحصائية */}
        <div className="row g-3 mb-4">
          
            <StatCard
              title="CUMULATIVE GPA"
              value="3.70"
              subtitle="+0.10 after Spring 2026"
              icon="bi bi-award"
              isPrimary="true"
            />

            <StatCard
              title="SEMESTER IMPROVEMENT"
              value="+0.20"
              subtitle="3.60 → 3.80 semester GPA"
              icon="bi bi-graph-up-arrow"
            />

            <StatCard
              title="DEPARTMENT RANK"
              value="12/128"
              subtitle="Computer Science Year 2 cohort"
              icon="bi bi-trophy"
            />

            <StatCard
              title="SUCCESSFUL COMPLETION"
              value="100%"
              subtitle="30 earned / 30 attempted credits"
              icon="bi bi-check-circle"
            />

        </div>

        {/* 3. مكان الرسم البياني (مؤقت لحد ما نذاكر Recharts) */}
        <div className="card border shadow-sm p-4 rounded-3 bg-card border-card mb-4">
          <div className="mb-3">
            <h5 className="fw-bold m-0 text-color">GPA trajectory</h5>
            <small className="muted-color">Semester performance against your department cohort</small>
          </div>

          <div
            className="rounded-3 border border-card bg-page d-flex justify-content-center align-items-center text-center p-5 mb-3"
            style={{ height: '240px' }}
          >
            <span className="muted-color">
              [Recharts Line Chart: Fall 2025 (3.60) → Spring 2026 (3.80) vs Dept Avg]
            </span>
          </div>

          <small className="color-blue fw-semibold">
            Your Spring GPA is 0.50 above the department average of 3.30.
          </small>
        </div>

        {/* 4. جدول ترتيب الدفعة (Department rankings) */}
        <div className="card border shadow-sm p-4 rounded-3 bg-card border-card mb-4">
          <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
            <div>
              <h5 className="fw-bold m-0 text-color">Department rankings</h5>
              <small className="muted-color">Computer Science • Year 2 • 128 students</small>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table align-middle mb-2">
              <thead>
                <tr className="muted-color small">
                  <th>RANK</th>
                  <th>STUDENT</th>
                  <th>EARNED CREDITS</th>
                  <th className="text-end">CUMULATIVE GPA</th>
                </tr>
              </thead>
              <tbody>
                {rankings.map((row) => (
                  <tr
                    key={row.rank}
                    className={row.isMe ? "fw-bold" : ""}
                    style={row.isMe ? { backgroundColor: 'rgba(61, 111, 158, 0.08)' } : {}}
                  >
                    <td className="text-color">{row.rank}</td>
                    <td className="text-color">
                      {row.name}{' '}
                      {row.isMe && (
                        <span className="badge bg-dif-card text-white ms-2 rounded-pill">You</span>
                      )}
                    </td>
                    <td className="muted-color">{row.credits}</td>
                    <td className="text-end fw-semibold text-color">{row.gpa}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <small className="muted-color d-block mt-2">
            Ties resolved by completed course average, then student ID. Results as of Spring 2026.
          </small>
        </div>

        <Footer/>

      </div>
    </>
  );
}

export default Analytics;