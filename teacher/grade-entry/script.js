// Only teachers and administrators may use this page (login page is two folders up)
requireRole(["teacher", "admin"], "../../login.html");

const studentsBySubject = {
  CIT2011: [
    { id: "23001", name: "Shanice Brown" },
    { id: "23002", name: "Marcus Campbell" },
    { id: "23003", name: "kemar Williams" }
  ],
  CMP1024: [
    { id: "23004", name: "Brianna Reid" },
    { id: "23005", name: "Devon Clarke" }
  ],
  MAT1047: [
    { id: "23006", name: "Kayla Grant" },
    { id: "23007", name: "Antonie Daley" }
  ]
};

// Grades are kept in localStorage so they survive a page refresh
let globalGrades = [];

try {
  const savedLog = localStorage.getItem("teacherGradeLog");
  if (savedLog != null) {
    globalGrades = JSON.parse(savedLog);
  }
} catch (error) {
  globalGrades = [];
}

// Copy one grade into "schoolGrades", the array the Report Card page reads.
function addToSchoolGrades(record) {
  let schoolGrades = [];
  try {
    const saved = localStorage.getItem("schoolGrades");
    if (saved != null) {
      schoolGrades = JSON.parse(saved);
    }
  } catch (error) {
    schoolGrades = [];
  }

  let student = null;
  for (let i = 0; i < schoolGrades.length; i++) {
    if (schoolGrades[i].id === record.studentId) {
      student = schoolGrades[i];
    }
  }
  if (student === null) {
    student = { id: record.studentId, name: record.studentName, class: "Not recorded", grades: [] };
    schoolGrades.push(student);
  }

  let updated = false;
  for (let j = 0; j < student.grades.length; j++) {
    if (student.grades[j].subject === record.subject) {
      student.grades[j].score = record.score;
      updated = true;
    }
  }
  if (!updated) {
    student.grades.push({ subject: record.subject, score: record.score });
  }

  localStorage.setItem("schoolGrades", JSON.stringify(schoolGrades));
}

function loadStudents() {
  const subject = document.getElementById("subjectSelect").value;
  const gradeSection = document.getElementById("gradeSection");
  const tableBody = document.getElementById("studentTableBody");

  tableBody.innerHTML = "";

  if (subject === "") {
    gradeSection.classList.add("hidden");
    return;
  }

  gradeSection.classList.remove("hidden");
  const studentList = studentsBySubject[subject];

  for (let i = 0; i < studentList.length; i++) {
    const student = studentList[i];
    const row = `
      <tr>
        <td>${student.id}</td>
        <td>${student.name}</td>
        <td>
          <input type="number" class="score-input" data-id="${student.id}" data-name="${student.name}" min="0" max="100" required>
        </td>
      </tr>
    `;
    tableBody.innerHTML += row;
  }
}

function saveGrades(event) {
  event.preventDefault();

  const subject = document.getElementById("subjectSelect").value;
  const inputs = document.getElementsByClassName("score-input");

  for (let i = 0; i < inputs.length; i++) {
    const record = {
      subject: subject,
      studentId: inputs[i].getAttribute("data-id"),
      studentName: inputs[i].getAttribute("data-name"),
      score: Number(inputs[i].value)
    };

    // Remove an older score for the same student and subject, so it is not listed twice
    for (let k = globalGrades.length - 1; k >= 0; k--) {
      if (globalGrades[k].studentId === record.studentId && globalGrades[k].subject === record.subject) {
        globalGrades.splice(k, 1);
      }
    }
    globalGrades.push(record);
    addToSchoolGrades(record);
  }

  localStorage.setItem("teacherGradeLog", JSON.stringify(globalGrades));

  alert("Grades saved! They will also appear on the Report Card page.");
  displaySavedGrades();
}

function displaySavedGrades() {
  const logList = document.getElementById("savedLog");
  logList.innerHTML = "";

  for (let i = 0; i < globalGrades.length; i++) {
    const item = globalGrades[i];
    logList.innerHTML += `<li><strong>${item.subject}</strong> - ${item.studentName} (${item.studentId}): <strong>${item.score}%</strong></li>`;
  }
}

displaySavedGrades();
