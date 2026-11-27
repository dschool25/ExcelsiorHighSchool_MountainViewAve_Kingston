// Only administrators may use this page
requireRole(["admin"]);

const SUBJECTS = ["Mathematics", "English A", "Biology", "Information Technology", "History"];

let students = [];
let grades = [];

function showMessage(text, isSuccess) {
  let box = document.getElementById("message");
  box.textContent = text;
  if (isSuccess) {
    box.className = "message success";
  } else {
    box.className = "message error";
  }
}

function loadData() {
  try {
    let savedStudents = localStorage.getItem("schoolStudents");
    let savedGrades = localStorage.getItem("schoolGrades");
    if (savedStudents != null) {
      students = JSON.parse(savedStudents);
    }
    if (savedGrades != null) {
      grades = JSON.parse(savedGrades);
    }
  } catch (error) {
    students = [];
    grades = [];
    showMessage("Could not load saved data.", false);
  }
}

// Find the saved score for one student and subject ("" if none)
function getScore(studentId, subject) {
  for (let i = 0; i < grades.length; i++) {
    if (grades[i].id == studentId) {
      for (let j = 0; j < grades[i].grades.length; j++) {
        if (grades[i].grades[j].subject == subject) {
          return grades[i].grades[j].score;
        }
      }
    }
  }
  return "";
}

// Work out a student's average from the saved grades
function getAverage(studentId) {
  let total = 0;
  let count = 0;
  for (let j = 0; j < SUBJECTS.length; j++) {
    let score = getScore(studentId, SUBJECTS[j]);
    if (score !== "") {
      total += score;
      count++;
    }
  }
  if (count == 0) {
    return "-";
  }
  return (total / count).toFixed(1);
}

function showMatrix() {
  let chosenClass = document.getElementById("classFilter").value;

  let head = "<tr><th>Student</th>";
  for (let j = 0; j < SUBJECTS.length; j++) {
    head += "<th>" + SUBJECTS[j] + "</th>";
  }
  head += "<th>Average</th></tr>";
  document.getElementById("matrixHead").innerHTML = head;

  let body = document.getElementById("matrixBody");
  body.innerHTML = "";

  if (students.length == 0) {
    body.innerHTML = "<tr><td colspan='" + (SUBJECTS.length + 2) +
      "'>No students yet. Register students in the Student Registry first.</td></tr>";
    return;
  }

  for (let i = 0; i < students.length; i++) {
    let s = students[i];
    if (chosenClass != "" && s.className != chosenClass) {
      continue;
    }

    let row = "<tr><td class='name-cell'>" + s.name + "<br><small>" + s.id + " · " + s.className + "</small></td>";

    // One number box per subject. The id tells us which student and subject it is.
    for (let j = 0; j < SUBJECTS.length; j++) {
      row += "<td><input type='number' min='0' max='100' class='score-input' id='score-" + i + "-" + j +
        "' value='" + getScore(s.id, SUBJECTS[j]) + "' aria-label='" + SUBJECTS[j] + " score for " + s.name + "'></td>";
    }
    row += "<td><strong>" + getAverage(s.id) + "</strong></td></tr>";
    body.innerHTML += row;
  }
}

function fillClassFilter() {
  let select = document.getElementById("classFilter");
  let classes = [];
  for (let i = 0; i < students.length; i++) {
    if (classes.indexOf(students[i].className) == -1) {
      classes.push(students[i].className);
    }
  }
  classes.sort();
  for (let i = 0; i < classes.length; i++) {
    let option = document.createElement("option");
    option.textContent = classes[i];
    select.appendChild(option);
  }
}

// Read every box on screen and save all grades at once
function saveAllGrades() {
  try {
    for (let i = 0; i < students.length; i++) {
      let s = students[i];
      // Skip rows hidden by the class filter (their boxes are not on screen)
      if (document.getElementById("score-" + i + "-0") == null) {
        continue;
      }

      let studentGrades = [];
      for (let j = 0; j < SUBJECTS.length; j++) {
        let text = document.getElementById("score-" + i + "-" + j).value;
        if (text == "") {
          continue;
        }
        let score = Number(text);
        if (score < 0 || score > 100) {
          throw new Error(s.name + "'s " + SUBJECTS[j] + " score must be between 0 and 100.");
        }
        studentGrades.push({ subject: SUBJECTS[j], score: score });
      }

      for (let k = grades.length - 1; k >= 0; k--) {
        if (grades[k].id == s.id) {
          grades.splice(k, 1);
        }
      }
      if (studentGrades.length > 0) {
        grades.push({ id: s.id, name: s.name, class: s.className, grades: studentGrades });
      }
    }

    localStorage.setItem("schoolGrades", JSON.stringify(grades));
    showMatrix();
    showMessage("Grades saved. The Report Card page can now use them.", true);
  } catch (error) {
    showMessage(error.message, false);
  }
}

window.addEventListener("load", function () {
  loadData();
  fillClassFilter();
  showMatrix();
  document.getElementById("classFilter").addEventListener("change", showMatrix);
  document.getElementById("saveGrades").addEventListener("click", saveAllGrades);
});
