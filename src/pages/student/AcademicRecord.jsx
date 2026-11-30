import { useAuth } from "../../contexts/AuthContext";
import { useEffect, useState } from "react";
import { getStudent } from "../../services/studentService";
import {calculateTermGpa,calculateQualityPoints,getTotalQualityPoints,getCompletedSemestersCount} from "../../utils/gpa";
import Loader from "../../components/Loader";
import Topbar from "../../components/Topbar";
import EmptyState from "../../components/EmptyState";
import StatCard from "../../components/StatCard";
import PageHeader from "../../components/PageHeader";
import TermFilterTabs from "../../components/TermFilterTabs";
import Footer from "../../components/Footer";

function AcademicRecord() {
    const { studentId, loading } = useAuth();

    const [student, setStudent] = useState(null);
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeTerm, setActiveTerm] = useState("all");

    // Fetch student data
    useEffect(() => {
        let ignore = false;

        if (!loading && studentId) {
            async function fetchStudent() {
                try {
                    const data = await getStudent(studentId);

                    if (!ignore) {
                        setStudent(data);
                    }
                } catch (err) {
                    if (!ignore) {
                        setError(err.message);
                    }
                } finally {
                    if (!ignore) {
                        setIsLoading(false);
                    }
                }
            }

            fetchStudent();
        } else if (!loading && !studentId) {
            setIsLoading(false);
        }

        return () => {
            ignore = true;
        };
    }, [studentId, loading]);

    if (isLoading) return <Loader />;

    if (error) {
        return <div className="alert alert-danger">{error}</div>;
    }

    if (!student) {
        return (
            <EmptyState
                title="No student data found"
                message="We couldn't find an academic record associated with your account."
            />
        );
    }

    const {
        studentId: studentID,
        program,
        cumulativeGpa,
        creditsEarned,
        completedCourses,
        results = [],
        standing = "Good"
    } = student;

    // General academic statistics
    const totalQualityPoints = getTotalQualityPoints(results);
    const completedSemesters = getCompletedSemestersCount(results);

    // Get unique semesters
    const allTerms = [
        ...new Set(results.map(course => course.term))
    ].sort().reverse();

    // Filter semesters
    const displayedTerms = activeTerm === "all"
        ? allTerms
        : allTerms.filter(term => term === activeTerm);

    // Calculate semester statistics
    const getSemesterStats = (termResults, term) => {
        const attemptedCredits = termResults.reduce(
            (sum, course) =>
                sum + Number(course.credits ?? course.creditHours ?? 0),
            0
        );

        const earnedCredits = termResults.reduce(
            (sum, course) =>
                sum + (
                    course.grade?.toUpperCase() !== "F"
                        ? Number(course.credits ?? course.creditHours ?? 0)
                        : 0
                ),
            0
        );

        const qualityPoints = getTotalQualityPoints(termResults);

        return {
            attemptedCredits,
            earnedCredits,
            qualityPoints,
            gpa: calculateTermGpa(results, term)
        };
    };

    // Grade styling
    const getGradeClass = (grade) => {
        return grade?.startsWith("A")
            ? "text-success"
            : "text-color";
    };

    return (
        <>
            <Topbar />

            <div className="flex-grow-1 p-4 bg-page">

                {/* Page Header */}
                <PageHeader
                    subtitle="MY ACADEMIC SPACE / FALL 2026"
                    title="Academic record"
                    description="Every course. Every milestone. Your complete academic history."
                    btnText="Download transcript"
                    btnLink="#"
                    btnIcon="bi-download"
                />

                {/* Academic Statistics */}
                <div className="row g-3 mb-4">

                    <StatCard
                        title="Cumulative GPA"
                        value={`${Number(cumulativeGpa).toFixed(2)} / 4.00`}
                        subtitle={`${totalQualityPoints.toFixed(2)} quality points ÷ ${creditsEarned} credits`}
                        icon="bi-award"
                        isPrimary={true}
                    />

                    <StatCard
                        title="Credits Earned"
                        value={creditsEarned}
                        subtitle={`${creditsEarned} attempted · 120 required`}
                        icon="bi-bookmark-check"
                    />

                    <StatCard
                        title="Completed Courses"
                        value={completedCourses ?? results.length}
                        subtitle={`Across ${completedSemesters} completed semesters`}
                        icon="bi-check-circle"
                    />

                    <StatCard
                        title="Academic Standing"
                        value={standing}
                        subtitle="No academic holds or failed courses"
                        icon="bi-shield-check"
                    />

                </div>

                {/* Semester Filters */}
                <TermFilterTabs
                    terms={allTerms}
                    activeTerm={activeTerm}
                    onTermChange={setActiveTerm}
                    studentId={studentID}
                    program={program}
                />

                {/* Semester Records */}
                {displayedTerms.length > 0 ? (

                    displayedTerms.map(term => {

                        const termResults = results.filter(
                            course => course.term === term
                        );

                        const stats = getSemesterStats(termResults, term);

                        return (
                            <div
                                key={term}
                                className="card border shadow-sm p-3 p-md-4 mb-4 rounded-3 bg-card border-card"
                            >

                                {/* Semester Header */}
                                <div className="d-flex justify-content-between align-items-start mb-3">

                                    <div>
                                        <h5 className="fw-bold m-0 text-color">
                                            {term}
                                        </h5>

                                        <small className="muted-color">
                                            {stats.attemptedCredits} attempted ·{" "}
                                            {stats.earnedCredits} earned credits ·{" "}
                                            {stats.qualityPoints.toFixed(2)} quality points
                                        </small>
                                    </div>

                                    <div className="text-end">
                                        <small className="muted-color d-block">
                                            SEMESTER GPA
                                        </small>

                                        <h4 className="fw-bold text-color mb-0">
                                            {stats.gpa.toFixed(2)}
                                        </h4>
                                    </div>

                                </div>

                                {/* Courses Table */}
                                <div className="table-responsive thead-style">

                                    <table className="table align-middle mb-0">

                                        <thead className="fs-6">
                                            <tr>
                                                <th>CODE</th>
                                                <th>COURSE</th>
                                                <th>CREDITS</th>
                                                <th>GRADE</th>
                                                <th>GRADE POINTS</th>
                                                <th>QUALITY POINTS</th>
                                            </tr>
                                        </thead>

                                        <tbody className="fs-6">

                                            {termResults.map((course, idx) => {

                                                const credits = Number(
                                                    course.credits ?? course.creditHours ?? 0
                                                );

                                                const grade = course.grade
                                                    ?.trim()
                                                    .toUpperCase();

                                                let points = null;
                                                let qualityPoints = null;

                                                if (grade) {
                                                    try {
                                                        points = calculateQualityPoints(1, grade);
                                                        qualityPoints = calculateQualityPoints(
                                                            credits,
                                                            grade
                                                        );
                                                    } catch {
                                                        // Invalid or incomplete grade
                                                    }
                                                }

                                                return (
                                                    <tr key={`${course.code || course.courseCode}-${idx}`}>

                                                        <td>
                                                            <span className="text-primary">
                                                                {course.code || course.courseCode}
                                                            </span>
                                                        </td>

                                                        <td className="text-color">
                                                            {course.title || course.name}
                                                        </td>

                                                        <td>{credits}</td>

                                                        <td>
                                                            <span className={`fw-bold ${getGradeClass(grade)}`}>
                                                                {grade || "--"}
                                                            </span>
                                                        </td>

                                                        <td>
                                                            {points !== null
                                                                ? points.toFixed(2)
                                                                : "--"}
                                                        </td>

                                                        <td>
                                                            {qualityPoints !== null
                                                                ? qualityPoints.toFixed(2)
                                                                : "--"}
                                                        </td>

                                                    </tr>
                                                );
                                            })}

                                        </tbody>

                                    </table>

                                </div>

                            </div>
                        );
                    })

                ) : (

                    <div className="card border shadow-sm p-4 rounded-3 bg-card border-card">
                        <div className="text-center py-3">
                            <p className="muted-color mb-0">
                                No courses found for the selected semester.
                            </p>
                        </div>
                    </div>

                )}

                {/* Bottom Information */}
                <div className="row g-3 mt-1 mb-4">

                    <div className="col-md-6">
                        <div className="card border shadow-sm p-3 rounded-3 bg-card border-card h-100">

                            <div className="d-flex align-items-center gap-2 mb-2">
                                <i className="bi bi-info-circle text-primary fs-5"></i>

                                <span className="fw-bold text-color">
                                    4.00 grading scale
                                </span>
                            </div>

                            <small className="muted-color">
                                A+ = 4.00 · A = 4.00 · A- = 3.70 ·
                                B+ = 3.30 · B = 3.00 · B- = 2.70 ·
                                C+ = 2.30 · C = 2.00 · C- = 1.70 ·
                                D+ = 1.30 · D = 1.00 · D- = 0.70 ·
                                F = 0.00
                            </small>

                        </div>
                    </div>

                    <div className="col-md-6">
                        <div className="card border shadow-sm p-3 rounded-3 bg-card border-card h-100">

                            <span className="fw-bold text-color mb-3">
                                Unofficial academic record
                            </span>

                            <small className="muted-color">
                                For a signed and stamped transcript, contact the Academic Office.
                            </small>

                        </div>
                    </div>

                </div>

                <Footer />

            </div>
        </>
    );
}

export default AcademicRecord;
