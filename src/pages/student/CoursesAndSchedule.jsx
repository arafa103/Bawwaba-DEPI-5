import WeeklyTimetableGrid from "../../components/schedule/WeeklyTimetableGrid";
import Topbar from "../../components/Topbar";

function CoursesAndSchedule() {
    return ( 
        <>
        <Topbar />
        <section className="bg-page">
            <div className="container-fluid bg-white py-4 px-3">
            <div className="py-4 px-3 rounded w-100">
                <h3 className="font-lora mb-4">Weekly Schedule</h3>
            <WeeklyTimetableGrid />
            </div>
            </div>
        </section>
        </>
     );
}

export default CoursesAndSchedule;