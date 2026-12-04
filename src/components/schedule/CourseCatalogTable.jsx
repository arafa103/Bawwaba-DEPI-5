import { getStudent } from '../../services/studentService';
import { listCourses } from '../../services/courseService';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Loader from '../Loader';
import { enrollInCourse, getStudentEnrollments } from '../../services/enrollmentService';

function CourseCatalogTable() {

    const { studentId } = useAuth()
    const [student, setStudent] = useState({})
    const [openCourses, setOpenCourses] = useState([])
    const [loading, setLoading] = useState(true)


    async function fetchStudent() {
        try {
            const stdnt = await getStudent(studentId)
            setStudent(stdnt)
        }
        catch (err) {
            console.log(err)
        }
    }

    async function fetchOpenCourses(id) {
        if (student) {
            const enrollments = await getStudentEnrollments(id)
            // console.log(`enrollments:`)
            // console.log(enrollments)
            try {
                const courses = await listCourses([])
                // console.log(`fetched courses: ${courses}`)
                setLoading(false)
                const filteredCourses = courses.filter((c) => (
                    c.department == student.department &&
                    c.status == 'Open' &&
                    !enrollments.includes(c.id)
                ))
                // console.log(`filtered:`)
                setOpenCourses(filteredCourses)
                // console.log(filteredCourses)
            } catch (err) {
                console.log(err)
            }
        }
    }

    async function onEnrollHandle(courseId, e) {
        try {
            // event.currentTarget.textContent = `enrolling`
            const course = await enrollInCourse(studentId, courseId)
            console.log(`enrolled in ${courseId} succesfully`)
            // event.currentTarget.textContent = `enrolled`
            // event.currentTarget.disabled = true
        }
        catch (err) {
            console.log(err)
            event.currentTarget.textContent = `enroll`
        }
    }

    useEffect(() => {
        fetchStudent()
    }, [])

    useEffect(() => {
        fetchOpenCourses(studentId)
    }, [student])

    return (
        <>
            {loading ?
                <Loader />
                :
                <table className="table table-hover">
                    <thead>
                        <tr>
                            <th scope="col" className='bg-page fw-medium font-lora'>Course</th>
                            <th scope="col" className='bg-page fw-medium font-lora'>Credits</th>
                            <th scope="col" className='bg-page fw-medium font-lora'>Schedule</th>
                            <th scope="col" className='bg-page fw-medium font-lora'>Enrollments Left</th>
                            <th className='bg-page fw-medium font-lora'></th>
                        </tr>
                    </thead>
                    {openCourses?.length ?
                        <tbody>
                            {openCourses.map((c) => (
                                <tr key={c.id}>
                                    <td className='fw-medium'>
                                        <p className='mb-1 fs-sm color-blue'>{c.code}</p>
                                        <p className='mt-0'>{c.title}</p>
                                    </td>
                                    <td>{c.credits}</td>
                                    <td>{c.schedule.map((s) => (
                                        `${s.day} ${s.start} - ${s.end}, `
                                    ))}</td>
                                    <td>{c.capacity - c.enrolled}</td>
                                    <td>
                                        <button className='btn btn-success' onClick={(e) => { onEnrollHandle(c.id, e) }}>enroll</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        :
                        <tbody>
                        <tr>
                            <td>No courses are open currently</td>
                        </tr>
                        </tbody>
                    }
                </table>
            }

        </>
    );
}

export default CourseCatalogTable;