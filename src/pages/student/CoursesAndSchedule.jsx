import WeeklyTimetableGrid from "../../components/schedule/WeeklyTimetableGrid";
import Topbar from "../../components/Topbar";
import CourseCatalogTable from '../../components/schedule/CourseCatalogTable'

function CoursesAndSchedule() {
    return (
        <>
            <Topbar />
            <div className="body bg-page">
                <section className="enrolled-section">
                    <div className="w-90 mx-auto py-4">
                        <div className="py-4 px-3 rounded bg-white shadow-sm w-100">
                            <h3 className="font-lora mb-4">Weekly Schedule</h3>
                            <WeeklyTimetableGrid />
                        </div>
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