import { useEffect, useState } from "react";
import { getStudentCourses } from '../../services/enrollmentService'
import { useAuth } from "../../contexts/AuthContext";

function WeeklyTimetableGrid() {
    const { studentId } = useAuth()
    const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
    const days = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"]
    const [enrolledCourses, setEnrolledCourses] = useState([])

    async function getEnrolledCourses() {
        try {
            const courses = await getStudentCourses(studentId)
            setEnrolledCourses(courses)
            console.log(courses)

        }
        catch (err) {
            console.log(err)
        }
    }

    useEffect(() => { getEnrolledCourses() }, [])

    return (
        <>
            <div className="py-4 px-3 rounded bg-body-tertiary w-100">
                <h3>Weekly Schedule</h3>
                <div className="time-table rounded active-blue">
                    {/* schedule[].day[0,1] */}
                    <div className="time-cell grid-cell p-2">time</div>
                    {hours.map((h) => (
                    <div className="time-cell grid-cell p-2">{h < 10? `0${h}`: h}:00</div>
                    ))}
                    {days.map((d) => (
                        <div className="day-cell grid-cell d-flex align-items-center justify-content-center" style={{gridRow: `${days.indexOf(d) + 2}`}}>{d}</div>
                    ))}
                </div>
            </div>
        </>
    );
}

export default WeeklyTimetableGrid;