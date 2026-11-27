const teachers = [
  { name: "Ms Pam", subject: "Mathematics",            department: "Mathematics" },
  { name: "Mr Potter", subject: "English A",              department: "Languages" },
  { name: "Mrs Dobbs", subject: "Biology",                department: "Science" },
  { name: "Ms Francis", subject: "Information Technology", department: "Technology" },
  { name: "Mr Henry", subject: "History",                department: "Humanities" },
  { name: "Ms Reid", subject: "Mathematics",            department: "Mathematics" }
];

// Build the table, showing only one subject if a filter is chosen
function showTeachers() {
  let chosen = document.getElementById("subjectFilter").value;
  let body = document.getElementById("teacherBody");
  body.innerHTML = "";

  for (let i = 0; i < teachers.length; i++) {
    let t = teachers[i];
    if (chosen == "" || t.subject == chosen) {
      let row = document.createElement("tr");
      row.innerHTML = "<td>" + t.name + "</td><td>" + t.subject + "</td><td>" + t.department + "</td>";
      body.appendChild(row);
    }
  }
}

// Fill the subject drop-down with each subject once
function fillSubjectFilter() {
  let select = document.getElementById("subjectFilter");
  let subjects = [];

  for (let i = 0; i < teachers.length; i++) {
    if (subjects.indexOf(teachers[i].subject) == -1) {
      subjects.push(teachers[i].subject);
    }
  }
  subjects.sort();

  for (let i = 0; i < subjects.length; i++) {
    let option = document.createElement("option");
    option.textContent = subjects[i];
    select.appendChild(option);
  }
}

window.addEventListener("load", function () {
  fillSubjectFilter();
  showTeachers();
  document.getElementById("subjectFilter").addEventListener("change", showTeachers);
});
