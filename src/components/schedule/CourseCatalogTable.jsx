import { getStudent } from '../../services/studentService';
import { listCourses } from '../../services/courseService';
import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Loader from '../Loader';
import { enrollInCourse } from '../../services/enrollmentService';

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

    async function fetchOpenCourses() {
        try {
            const courses = await listCourses({ department: student.department, status: "Open" })
            setLoading(false)
            setOpenCourses(courses)
            console.log(courses)
        } catch (err) {
            console.log(err)
        }
    }

    // async function onEnrollHandle(){
    //     try{
    //         enrollInCourse(studentId, )
    //     }
    // }

    useEffect(() => {
        fetchStudent()
    }, [])

    useEffect(() => {
        fetchOpenCourses()
    }, [student])

    return (
        <>
            {loading ?
                <Loader />
                :
                <table className="table">
                    <thead className="">
                        <tr className="">
                            <th scope="col">Course</th>
                            <th scope="col">Credits</th>
                            <th scope="col">Schedule</th>
                            <th scope="col">Enrollments Left</th>
                            <th></th>
                        </tr>
                    </thead>
                    {openCourses?.length ?
                        <tbody>
                            {openCourses.map((c) => (
                                <tr>
                                    <td className='fw-medium'>{c.code}</td>
                                    <td>{c.credits}</td>
                                    <td>{c.schedule.map((s) => (
                                        `${s.day} ${s.start} - ${s.end}, `
                                    ))}</td>
                                    <td>{c.capacity - c.enrolled}</td>
                                    <td>
                                         <button className='btn btn-success'>enroll</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        :
                        <tr>No courses are open currently</tr>
                    }
                </table>
            }

        </>
    );
}

export default CourseCatalogTable;