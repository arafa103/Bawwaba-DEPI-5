
const gradePoints = {
  'A+': 4.0, 'A': 4.0, 'A-': 3.7,
  'B+': 3.3, 'B': 3.0, 'B-': 2.7,
  'C+': 2.3, 'C': 2.0, 'C-': 1.7,
  'D+': 1.3, 'D': 1.0, 'D-': 0.7,
  'F': 0.0
};

export function calculateQualityPoints(credits, grade) {
  if (typeof grade !== "string") {
    throw new Error("Grade Must be String!");
  }

  if (!Number.isFinite(credits) || credits <= 0) {
    throw new Error("Credits must be a positive number!");
  }

  grade = grade.trim().toUpperCase();

  if (gradePoints[grade] === undefined) {
    throw new Error("You entered invalid grade!");
  }

  return credits * gradePoints[grade];
}

export function calculateTermGpa(results, term) {
  const termResults = results.filter(
    course => course.term === term && course.grade?.trim()
  );

  const totalTermCredits = termResults.reduce(
    (acc, course) => acc + course.credits, 0
  );

  if (totalTermCredits === 0) return 0;

  const totalTermQualityPoints = termResults.reduce(
    (acc, course) => acc + calculateQualityPoints(course.credits, course.grade),
    0
  );

  return totalTermQualityPoints / totalTermCredits;
}

export function calculateCumulativeGpa(results) {
  const gradedResults = results.filter(
    course => course.grade?.trim()
  );

  const totalQualityPoints = gradedResults.reduce(
    (acc, course) => acc + calculateQualityPoints(course.credits, course.grade),
    0
  );

  const totalCredits = gradedResults.reduce(
    (acc, course) => acc + course.credits, 0
  );

  if (totalCredits === 0) return 0;

  return totalQualityPoints / totalCredits;
}

export function getTotalQualityPoints(results) {
  return results?.reduce((sum, course) => {
    try {
      if (typeof course.grade === 'string' && course.grade.trim()) {
        return sum + calculateQualityPoints(course.credits, course.grade);
      }
      return sum;
    } catch {
      return sum;
    }
  }, 0) || 0;
}

export function getCompletedSemestersCount(results) {
  return results ? new Set(results.map(c => c.term)).size : 0;
}
