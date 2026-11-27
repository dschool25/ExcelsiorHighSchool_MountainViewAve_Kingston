// Every signed-in role may view this page
requireRole(["viewer", "admin", "teacher"]);

function readArray(key) {
  try {
    let saved = localStorage.getItem(key);
    if (saved == null) {
      return [];
    }
    return JSON.parse(saved);
  } catch (error) {
    return [];
  }
}

function formatJMD(amount) {
  return "JMD " + amount.toLocaleString("en-US", { minimumFractionDigits: 2 });
}

// Same status rule as the Financial Ledger
function getStatus(account) {
  let balance = account.tuition - account.paid;
  if (balance <= 0) {
    return "Paid";
  } else if (account.paid > 0) {
    return "Pending";
  } else {
    return "Outstanding";
  }
}

// IDs of the students in the chosen semester ("" = everyone)
function studentIdsInSemester(semester) {
  let students = readArray("schoolStudents");
  let ids = [];
  for (let i = 0; i < students.length; i++) {
    if (semester == "" || students[i].semester == semester) {
      ids.push(students[i].id);
    }
  }
  return ids;
}

// Turn a list of { label, value, text } into a table with a bar for each row.
function drawReport(rows, valueHeading, fullBar) {
  if (rows.length == 0) {
    return "<p class='note'>No data for this report yet.</p>";
  }
  let max = 0;
  if (fullBar != undefined) {
    max = fullBar;
  } else {
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].value > max) {
        max = rows[i].value;
      }
    }
  }

  let html = "<table class='report-table'><thead><tr><th>Group</th><th>" + valueHeading +
    "</th><th class='bar-col'>Chart</th></tr></thead><tbody>";
  for (let i = 0; i < rows.length; i++) {
    let width = max == 0 ? 0 : (rows[i].value / max) * 100;
    html += "<tr><td>" + rows[i].label + "</td><td>" + rows[i].text + "</td>" +
      "<td class='bar-col'><div class='bar' style='width:" + width + "%'></div></td></tr>";
  }
  html += "</tbody></table>";
  return html;
}

// Report 1: how many students in each class
function enrolmentReport(semester) {
  let students = readArray("schoolStudents");
  let classes = [];
  let counts = [];

  for (let i = 0; i < students.length; i++) {
    if (semester != "" && students[i].semester != semester) {
      continue;
    }
    let position = classes.indexOf(students[i].className);
    if (position == -1) {
      classes.push(students[i].className);
      counts.push(1);
    } else {
      counts[position]++;
    }
  }

  let rows = [];
  for (let i = 0; i < classes.length; i++) {
    rows.push({ label: classes[i], value: counts[i], text: counts[i] + " student(s)" });
  }
  return drawReport(rows, "Students");
}

// Report 2: the average score in each subject
function gradesReport(semester) {
  let grades = readArray("schoolGrades");
  let allowed = studentIdsInSemester(semester);
  let subjects = [];
  let totals = [];
  let counts = [];

  for (let i = 0; i < grades.length; i++) {
    if (allowed.indexOf(grades[i].id) == -1) {
      continue;
    }
    for (let j = 0; j < grades[i].grades.length; j++) {
      let g = grades[i].grades[j];
      let position = subjects.indexOf(g.subject);
      if (position == -1) {
        subjects.push(g.subject);
        totals.push(g.score);
        counts.push(1);
      } else {
        totals[position] += g.score;
        counts[position]++;
      }
    }
  }

  let rows = [];
  for (let i = 0; i < subjects.length; i++) {
    let average = totals[i] / counts[i];
    rows.push({ label: subjects[i], value: average, text: average.toFixed(1) + "% (" + counts[i] + " student(s))" });
  }
  return drawReport(rows, "Average", 100);
}

// Report 3: how many accounts are Paid, Pending and Outstanding
function feesReport(semester) {
  let ledger = readArray("ledgerStudents");
  let allowed = studentIdsInSemester(semester);
  let labels = ["Paid", "Pending", "Outstanding"];
  let counts = [0, 0, 0];
  let owed = 0;

  for (let i = 0; i < ledger.length; i++) {
    if (semester != "" && allowed.indexOf(ledger[i].id) == -1) {
      continue;
    }
    counts[labels.indexOf(getStatus(ledger[i]))]++;
    owed += ledger[i].tuition - ledger[i].paid;
  }

  let rows = [];
  for (let i = 0; i < labels.length; i++) {
    rows.push({ label: "<span class='status " + labels[i].toLowerCase() + "'>" + labels[i] + "</span>",
                value: counts[i], text: counts[i] + " account(s)" });
  }
  if (counts[0] + counts[1] + counts[2] == 0) {
    return "<p class='note'>No ledger accounts for this filter yet.</p>";
  }
  return drawReport(rows, "Accounts") + "<p><strong>Total still owed:</strong> " + formatJMD(owed) + "</p>";
}

function showReport() {
  let type = document.getElementById("reportType").value;
  let semester = document.getElementById("semesterFilter").value;
  let title = document.getElementById("reportTitle");
  let output = document.getElementById("reportOutput");
  let suffix = semester == "" ? " (all semesters)" : " (" + semester + ")";

  if (type == "enrolment") {
    title.textContent = "Enrolment by Class" + suffix;
    output.innerHTML = enrolmentReport(semester);
  } else if (type == "grades") {
    title.textContent = "Average Score by Subject" + suffix;
    output.innerHTML = gradesReport(semester);
  } else {
    title.textContent = "Fee Status Summary" + suffix;
    output.innerHTML = feesReport(semester);
  }
}

window.addEventListener("load", function () {
  document.getElementById("reportType").addEventListener("change", showReport);
  document.getElementById("semesterFilter").addEventListener("change", showReport);
  showReport();
});
