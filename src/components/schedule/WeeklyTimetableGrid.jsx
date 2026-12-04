import { useEffect, useState } from "react";
import { getStudentCourses } from '../../services/enrollmentService'
import { useAuth } from "../../contexts/AuthContext";
import Loader from "../Loader";

function WeeklyTimetableGrid() {
    const { studentId } = useAuth()
    const hours = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
    const days = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"]
    const [enrolledCourses, setEnrolledCourses] = useState([])
    const [loading, setLoading] = useState(true)

    async function getEnrolledCourses() {
        try {
            const courses = await getStudentCourses(studentId)
            setEnrolledCourses(courses)
            setLoading(false)
            // console.log(courses)
        }
        catch (err) {
            console.log(err)
        }
    }

    useEffect(() => { getEnrolledCourses() }, [])

    return (
        <>
            {loading ?
                <Loader />
                :
                <div className="time-table rounded w-100">
                    {/* schedule[].day[0,1] */}
                    <div className="time-cell grid-cell p-2">time</div>
                    {hours.map((h) => (
                        <div key={hours.indexOf(h)} className="time-cell grid-cell p-2">{h < 10 ? `0${h}` : h}:00</div>
                    ))}
                    {days.map((d) => (
                        <div key={days.indexOf(d)} className="day-cell grid-cell d-flex align-items-center justify-content-center" style={{ gridRow: `${days.indexOf(d) + 2}` }}>{d}</div>
                    ))}
                    {/* iterating on each lecture in each course */}
                    {enrolledCourses.map((e) => (
                        e.schedule.map((l) => (
                            <div key={`${e.code}_${l.day}`} className="grid-cell course-cell p-2 bg-white rounded m-1 shadow-sm" style={{ gridRow: `${days.indexOf(l.day) + 2}`, gridColumn: `${+(l.start.substr(0, 2)) - 6} / ${+(l.start.substr(0, 2)) - 4}` }}>
                                <h4 className="fs-6 m-1">{e.code} - {e.section}</h4>
                                <p>{e.title}</p>
                                <p className="mt-2">{e.instructor}</p>
                            </div>
                        ))
                    ))
                    }
                </div>

            }
        </>
    );
}

export default WeeklyTimetableGrid;