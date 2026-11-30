import { Link } from 'react-router-dom';
import Topbar from '../../components/Topbar';
import PageHeader from '../../components/PageHeader';
import StatCard from '../../components/StatCard';
import Footer from '../../components/Footer';

 function Overview() {
  return (
    
    <>

    <Topbar/>
    

    <div className="flex-grow-1 p-4 bg-page">

      <PageHeader
      subtitle="My Academic Space / Fall 2026"
      title="A clear view of your next chapter."
      description="Welcome back, Ahmed. Here's where you stand this semester."
      btnText="View academic record"
      btnLink="/student/record"
      btnIcon="bi bi-arrow-up-right"
      />
      
      <div className="card border shadow-sm p-3 mb-4 rounded-3 bg-card border-card">
        <div className="d-flex justify-content-between align-items-center gap-3">
          <div className="d-flex align-items-center gap-3 flex-wrap">
            
            <h5 className="m-0 fw-bold text-color" >Ahmed Mostafa</h5>
            <span className="muted-color">|</span>
            <span className="fs-7 muted-color" >20250042</span>
            <span className="fs-7 muted-color" >Computer Science • Year 2</span>
          </div>
          <span className="badge text-success border border-success px-3 py-2 rounded-pill">
            Good standing
          </span>
        </div>
      </div>


      <div className="row g-3 mb-4">

        <StatCard 
            title="Cumulative GPA" 
            value="3.70" 
            subtitle="Out of 4.00 • 30 earned credits" 
            icon="bi-mortarboard" 
            isPrimary={true}
          />

          <StatCard
          title="Last semester GPA"
          value="3.80"
          subtitle="Spring 2026 • +0.20 from Fall"
          icon="bi-graph-up-arrow"
          />

          <StatCard
          title="Degree progress"
          value="25%"
          subtitle="30 of 120 credits completed"
          icon="bi-clock-history"
          />

          <StatCard
          title="Current enrollment"
          value="15 credits"
          subtitle="5 courses · Fall 2026"
          icon="bi-book"
          />

      </div>
      
      <div className="card border shadow-sm p-4 mb-4 rounded-3 bg-card border-card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold m-0 text-color" >Your performance, over time</h5>
            <small className="muted-color">Completed semesters • 4.00 GPA scale</small>
          </div>
          <Link to="/student/analytics" className="text-decoration-none fw-semibold fs-7 color-blue">
            Explore analytics <i className="bi bi-arrow-right"></i>
          </Link>
        </div>
        
  
        <div className="py-5 text-center border rounded my-2 bg-page border-card">
          <div className="fs-6 mb-2 muted-color">Recharts Line Chart: Fall 2025 (3.60) <i className="bi bi-arrow-right"></i> Spring 2026 (3.80)</div>
        </div>
        
        <div className="d-flex gap-4 mt-2 fs-7 muted-color">
          <span> Your semester GPA</span>
          <span> Department average</span>
        </div>
      </div>

     
      <div className="card border shadow-sm p-4 rounded-3 bg-card border-card">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="fw-bold m-0 text-color">Current courses</h5>
            <p className="muted-color">Fall 2026 • 5 enrolled courses • 15 credit hours</p>
          </div>
          <Link to="/student/schedule" className="text-decoration-none fw-semibold fs-6 color-blue">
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
              <tr>
                <td><span>CS201</span ><br/>Data Structures</td>
                <td>Dr. Sara Ali</td>
                <td>3</td>
                <td><p className="badge border rounded-pill mt-4" >In progress</p></td>
              </tr>
              <tr>
                <td><span>CS203</span><br/>Database Systems</td>
                <td>Dr. Omar Khaled</td>
                <td>3</td>
                <td><p className="badge border rounded-pill mt-4">In progress</p></td>
              </tr>
              <tr>
                <td><span>CS205</span><br/>Operating Systems</td>
                <td>Dr. Laila Farouk</td>
                <td>3</td>
                <td><p className="badge border rounded-pill mt-4" >In progress</p></td>
              </tr>
              <tr>
                <td><span>MATH201</span><br/>Discrete Mathematics</td>
                <td>Dr. Hany Adel</td>
                <td>3</td>
                <td><p className="badge border rounded-pill mt-4">In progress</p></td>
              </tr>
              <tr>
                <td><span>HUM201</span><br/>Technical Writing</td>
                <td>Dr. Mona Saad</td>
                <td>3</td>
                <td><p className="badge border rounded-pill mt-4">In progress</p></td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="muted-color">Fall grades will appear after final results are published.</p>
      </div>
      <Footer/>

    </div>
    </>
  );
}
export default Overview