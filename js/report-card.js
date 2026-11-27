// Only signed-in users with these roles may use this page (see auth.js)
requireRole(["teacher", "admin"]);

// Sample students, used until grades are saved in localStorage under "schoolGrades"
let students = [
  {
    id: "1001",
    name: "Jordan Smith",
    class: "Grade 10A",
    grades: [
      { subject: "Mathematics", score: 85 },
      { subject: "English A", score: 78 },
      { subject: "Biology", score: 91 }
    ]
  },
  {
    id: "1002",
    name: "Kim Brown",
    class: "Grade 10B",
    grades: [
      { subject: "Mathematics", score: 62 },
      { subject: "English A", score: 70 },
      { subject: "Biology", score: 55 }
    ]
  }
];

// Use saved data if another module has stored some
try {
  let saved = localStorage.getItem("schoolGrades");
  if (saved != null) {
    students = JSON.parse(saved);
  }
} catch (error) {
  console.log("Could not read saved grades, using sample data.");
}

const studentSelect = document.getElementById("studentSelect");
const generateButton = document.getElementById("generateButton");
const reportCard = document.getElementById("reportCard");

// Turn a score into a letter grade
function calcGrade(score) {
  if (score >= 90) {
    return "A";
  } else if (score >= 80) {
    return "B";
  } else if (score >= 70) {
    return "C";
  } else if (score >= 60) {
    return "D";
  } else {
    return "F";
  }
}

function loadStudents() {
  students.forEach(function (student) {
    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = student.name;
    studentSelect.appendChild(option);
  });
}

// Build the report card for the chosen student
function generateReport() {
  const studentID = studentSelect.value;
  const student = students.find(function (item) {
    return item.id === studentID;
  });

  if (!student) {
    alert("Please select a student.");
    return;
  }

  document.getElementById("studentInfo").innerHTML =
    `<p>Student Name: ${student.name}</p>
     <p>Student ID: ${student.id}</p>
     <p>Class: ${student.class}</p>`;

  const gradeTable = document.getElementById("gradeTable");
  gradeTable.innerHTML = "";

  let total = 0;

  student.grades.forEach(function (item) {
    total += item.score;

    const row = document.createElement("tr");
    row.innerHTML =
      `<td>${item.subject}</td>
       <td>${item.score}%</td>
       <td>${calcGrade(item.score)}</td>`;

    gradeTable.appendChild(row);
  });

  const average = total / student.grades.length;

  document.getElementById("average").textContent =
    "Average: " + average.toFixed(2) + "%";

  document.getElementById("overallGrade").textContent =
    "Overall Grade: " + calcGrade(average);

  document.getElementById("result").textContent =
    average >= 50 ? "Result: Pass" : "Result: Fail";

  reportCard.classList.remove("hidden");
}

reportCard.classList.add("hidden");

generateButton.addEventListener("click", generateReport);

loadStudents();
