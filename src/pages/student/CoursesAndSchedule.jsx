import WeeklyTimetableGrid from "../../components/schedule/WeeklyTimetableGrid";
import Topbar from "../../components/Topbar";
import CourseCatalogTable from '../../components/schedule/CourseCatalogTable'
import SelectedCoursesPanel from "../../components/schedule/SelectedCoursesPanel";

function CoursesAndSchedule() {
    return (
        <>
            <Topbar />
            <div className="body bg-page">
                <section className="enrolled-section">
                    <div className="w-95 mx-auto py-4 d-flex justify-content-between gap-3">
                        <div className=" weekly-schedule-panel p-4 rounded bg-white shadow-sm w-75">
                            <h3 className="font-lora mb-4 fs-4">Weekly Schedule</h3>
                            <WeeklyTimetableGrid />
                        </div>
                        <SelectedCoursesPanel />
                    </div>
                </section>
                <section className="open-courses">
                    <div className="container w-90 mx-auto py-4 px-3 rounded shadow-sm bg-white">
                        <h3 className="font-lora mb-4">Opened Courses</h3>
                        <CourseCatalogTable />
                    </div>
                </section>

            </div>
        </>
    );
}

export default CoursesAndSchedule;