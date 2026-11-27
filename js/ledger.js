// Only signed-in users with these roles may use this page (see auth.js)
requireRole(["admin"]);

let students = [];

let transactions = [];

function formatJMD(amount) {
  return "JMD " + amount.toLocaleString("en-US", { minimumFractionDigits: 2 });
}

function showMessage(text, isSuccess) {
  let box = document.getElementById("message");
  box.textContent = text;
  if (isSuccess) {
    box.className = "message success";
  } else {
    box.className = "message error";
  }
}

function saveData() {
  localStorage.setItem("ledgerStudents", JSON.stringify(students));
  localStorage.setItem("ledgerTransactions", JSON.stringify(transactions));
}

// Work out the status of an account
function getStatus(student) {
  let balance = student.tuition - student.paid;

  if (balance <= 0) {
    return "Paid";
  } else if (student.paid > 0) {
    return "Pending";
  } else {
    return "Outstanding";
  }
}

// Build the ledger table from the students array
function showLedger() {
  let body = document.getElementById("ledgerBody");
  body.innerHTML = "";

  if (students.length == 0) {
    body.innerHTML = "<tr><td colspan='6'>No students added yet.</td></tr>";
    return;
  }

  for (let i = 0; i < students.length; i++) {
    let s = students[i];
    let balance = s.tuition - s.paid;
    let status = getStatus(s);

    let row = document.createElement("tr");
    row.innerHTML =
      "<td>" + s.id + "</td>" +
      "<td>" + s.name + "</td>" +
      "<td>" + formatJMD(s.tuition) + "</td>" +
      "<td>" + formatJMD(s.paid) + "</td>" +
      "<td>" + formatJMD(balance) + "</td>" +
      "<td><span class='status " + status.toLowerCase() + "'>" + status + "</span></td>";
    body.appendChild(row);
  }
}

function showStudentOptions() {
  let select = document.getElementById("payStudent");
  select.innerHTML = "<option value=''>Select a student</option>";

  for (let i = 0; i < students.length; i++) {
    let option = document.createElement("option");
    option.value = students[i].id;
    option.textContent = students[i].id + " - " + students[i].name;
    select.appendChild(option);
  }
}

function showTransactions() {
  let list = document.getElementById("transactionList");
  list.innerHTML = "";

  if (transactions.length == 0) {
    list.innerHTML = "<li>No payments recorded yet.</li>";
    return;
  }

  for (let i = 0; i < transactions.length; i++) {
    let t = transactions[i];
    let item = document.createElement("li");
    item.textContent = t.date + " - " + t.name + " paid " + formatJMD(t.amount);
    list.appendChild(item);
  }
}

function refreshPage() {
  showLedger();
  showStudentOptions();
  showTransactions();
}

// Find a student by ID (null if not found)
function findStudent(id) {
  for (let i = 0; i < students.length; i++) {
    if (students[i].id == id) {
      return students[i];
    }
  }
  return null;
}

window.addEventListener("load", function () {
  // The saved data might be damaged, so reading it is wrapped in try...catch
  try {
    let savedStudents = localStorage.getItem("ledgerStudents");
    let savedTransactions = localStorage.getItem("ledgerTransactions");
    if (savedStudents != null) {
      students = JSON.parse(savedStudents);
    }
    if (savedTransactions != null) {
      transactions = JSON.parse(savedTransactions);
    }
  } catch (error) {
    students = [];
    transactions = [];
    showMessage("Could not load saved ledger.", false);
  }
  refreshPage();

  document.getElementById("studentForm").addEventListener("submit", function (event) {
    event.preventDefault();

    // throw stops the save and jumps to catch, which shows the message
    try {
      let id = document.getElementById("studentId").value.trim();
      let name = document.getElementById("studentName").value.trim();
      let tuition = Number(document.getElementById("tuition").value);

      if (id == "" || name == "") {
        throw new Error("Enter the student's ID and name.");
      }
      if (tuition <= 0) {
        throw new Error("Tuition must be more than 0.");
      }
      // Student ID is the key - no duplicates
      if (findStudent(id) != null) {
        throw new Error("Student " + id + " is already in the ledger.");
      }

      students.push({ id: id, name: name, tuition: tuition, paid: 0 });
      saveData();
      refreshPage();
      this.reset();
      showMessage(name + " added to the ledger.", true);
    } catch (error) {
      showMessage(error.message, false);
    }
  });

  document.getElementById("paymentForm").addEventListener("submit", function (event) {
    event.preventDefault();

    // A payment cannot be more than the balance still owed
    try {
      let id = document.getElementById("payStudent").value;
      let amount = Number(document.getElementById("payAmount").value);
      let student = findStudent(id);

      if (student == null) {
        throw new Error("Select a student.");
      }
      if (amount <= 0) {
        throw new Error("Payment must be more than 0.");
      }

      let balance = student.tuition - student.paid;
      if (amount > balance) {
        throw new Error("Payment is more than the balance of " + formatJMD(balance) + ".");
      }

      student.paid = student.paid + amount;
      transactions.push({
        studentId: student.id,
        name: student.name,
        amount: amount,
        date: new Date().toLocaleDateString()
      });

      saveData();
      refreshPage();
      this.reset();
      showMessage("Payment of " + formatJMD(amount) + " recorded for " + student.name + ".", true);
    } catch (error) {
      showMessage(error.message, false);
    }
  });

  document.getElementById("clearLedger").addEventListener("click", function () {
    if (confirm("Delete all students and payments?")) {
      students = [];
      transactions = [];
      localStorage.removeItem("ledgerStudents");
      localStorage.removeItem("ledgerTransactions");
      refreshPage();
      showMessage("Ledger cleared.", true);
    }
  });
});
