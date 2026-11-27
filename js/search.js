// Every signed-in role may view this page
requireRole(["viewer", "admin", "teacher"]);

// Read one array from localStorage ([] if missing or damaged)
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

function findById(list, id) {
  for (let i = 0; i < list.length; i++) {
    if (list[i].id == id) {
      return list[i];
    }
  }
  return null;
}

// The three parts of a result card
function profileHtml(s) {
  return "<h3>Profile</h3>" +
    "<p><strong>Class:</strong> " + s.className + "</p>" +
    "<p><strong>Semester:</strong> " + s.semester + "</p>" +
    "<p><strong>Guardian email:</strong> " + s.email + "</p>";
}

function gradesHtml(record) {
  if (record == null) {
    return "<h3>Grades</h3><p class='note'>No grades recorded.</p>";
  }
  let html = "<h3>Grades</h3><table><thead><tr><th>Subject</th><th>Score</th></tr></thead><tbody>";
  let total = 0;
  for (let i = 0; i < record.grades.length; i++) {
    html += "<tr><td>" + record.grades[i].subject + "</td><td>" + record.grades[i].score + "%</td></tr>";
    total += record.grades[i].score;
  }
  html += "</tbody></table>";
  html += "<p><strong>Average:</strong> " + (total / record.grades.length).toFixed(1) + "%</p>";
  return html;
}

function financeHtml(account, transactions) {
  if (account == null) {
    return "<h3>Financial Statement</h3><p class='note'>No ledger account.</p>";
  }
  let status = getStatus(account);
  let html = "<h3>Financial Statement</h3>" +
    "<p><strong>Tuition:</strong> " + formatJMD(account.tuition) + "</p>" +
    "<p><strong>Paid:</strong> " + formatJMD(account.paid) + "</p>" +
    "<p><strong>Balance:</strong> " + formatJMD(account.tuition - account.paid) + "</p>" +
    "<p><strong>Status:</strong> <span class='status " + status.toLowerCase() + "'>" + status + "</span></p>";

  let payments = "";
  for (let i = 0; i < transactions.length; i++) {
    if (transactions[i].studentId == account.id) {
      payments += "<li>" + transactions[i].date + ": " + formatJMD(transactions[i].amount) + "</li>";
    }
  }
  if (payments != "") {
    html += "<p><strong>Payments:</strong></p><ul class='plain-list'>" + payments + "</ul>";
  }
  return html;
}

function runSearch() {
  let text = document.getElementById("searchInput").value.trim().toLowerCase();
  let type = document.getElementById("recordType").value;
  let results = document.getElementById("results");

  let students = readArray("schoolStudents");
  let grades = readArray("schoolGrades");
  let ledger = readArray("ledgerStudents");
  let transactions = readArray("ledgerTransactions");

  results.innerHTML = "";
  let found = 0;

  for (let i = 0; i < students.length; i++) {
    let s = students[i];
    let matches = text == "" || s.name.toLowerCase().indexOf(text) != -1 || s.id.indexOf(text) == 0;
    if (!matches) {
      continue;
    }
    found++;

    let card = "<section class='card result-card'><h2>" + s.name + " <small>(" + s.id + ")</small></h2><div class='result-grid'>";
    if (type == "all" || type == "profile") {
      card += "<div>" + profileHtml(s) + "</div>";
    }
    if (type == "all" || type == "grades") {
      card += "<div>" + gradesHtml(findById(grades, s.id)) + "</div>";
    }
    if (type == "all" || type == "finance") {
      card += "<div>" + financeHtml(findById(ledger, s.id), transactions) + "</div>";
    }
    card += "</div></section>";
    results.innerHTML += card;
  }

  if (students.length == 0) {
    results.innerHTML = "<section class='card'><p>No students have been registered yet.</p></section>";
  } else if (found == 0) {
    results.innerHTML = "<section class='card'><p>No student matches \"" + text + "\".</p></section>";
  }
}

window.addEventListener("load", function () {
  document.getElementById("searchForm").addEventListener("submit", function (event) {
    event.preventDefault();
    runSearch();
  });
  document.getElementById("searchInput").addEventListener("input", runSearch);
  document.getElementById("recordType").addEventListener("change", runSearch);
  runSearch();
});
