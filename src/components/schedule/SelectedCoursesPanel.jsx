import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { getStudentCourses, dropCourse } from "../../services/enrollmentService";
import Loader from "../Loader";

function SelectedCoursesPanel() {
    const { studentId } = useAuth()
    const [enrolledCourses, setEnrolledCourses] = useState([])
    const [loading, setLoading] = useState(true)

    async function fetchCourses() {
        try {
            const resCourses = await getStudentCourses(studentId)
            setEnrolledCourses(resCourses)
            setLoading(false)
        }
        catch (err) {
            console.log(err)
        }
    }

    async function handleDropCourse(courseId){
        // event.currentTarget.disabled = true
        try{
            await dropCourse(studentId, courseId)
            console.log(`${courseId} dropped successfully`)
        }
        catch(err){
            console.log(err)
        }
    }

    useEffect(() => { fetchCourses() }, [])


    return (
        <>
            <div className="enrolled-courses-panel p-4 bg-white rounded shadow-sm">
                <h3 className="font-lora mb-2">Enrolled courses</h3>
                <p className="mb-4 fs-sm muted-color">{enrolledCourses.length} courses</p>
                {loading? 
                    <Loader />
                    :
                    <div className="enrolled-courses-list">
                        {
                            enrolledCourses.map((c) => (
                                <div className="course-card pt-3" key={c.id}>
                                    <div className="top-row d-flex align-items-start justify-content-between">
                                        <p className="d-inline-block fs-sm color-blue mt-2">{c.code} - {c.credits} cr</p>
                                        <button className="btn btn-sm color muted-color" onClick={() => {handleDropCourse(c.id)}}>x</button>
                                    </div>
                                    <p className="fs-sm m-0">{c.title}</p>
                                    <div className="bottom-row">
                                        <p className="d-inline-block fs-xxs muted-color">{c.schedule[0].day} {c.schedule[0].start}-{c.schedule[0].end} 
                                            {c.schedule.length > 1? `  &  ${c.schedule[1].day} ${c.schedule[1].start}-${c.schedule[1].end}`: ``}
                                        </p>
                                    </div>
                                </div>
                            ))
                        }
                    </div>
                }
            </div>

        </>
    );
}

export default SelectedCoursesPanel;