// Only administrators may use this page
requireRole(["admin"]);

let students = [];
let editingId = null;

function loadStudents() {
  try {
    let saved = localStorage.getItem("schoolStudents");
    if (saved != null) {
      students = JSON.parse(saved);
    }
  } catch (error) {
    students = [];
    showMessage("Could not load saved students.", false);
  }
}

function saveStudents() {
  localStorage.setItem("schoolStudents", JSON.stringify(students));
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

// Find a student's position in the array (-1 if not found)
function findIndex(id) {
  for (let i = 0; i < students.length; i++) {
    if (students[i].id == id) {
      return i;
    }
  }
  return -1;
}

// READ: build the table, showing only the chosen cohort
function showStudents() {
  let cohort = document.getElementById("cohortFilter").value;
  let body = document.getElementById("registryBody");
  body.innerHTML = "";
  let shown = 0;

  for (let i = 0; i < students.length; i++) {
    let s = students[i];
    if (cohort != "" && s.semester != cohort) {
      continue;
    }
    shown++;

    let row = document.createElement("tr");
    row.innerHTML =
      "<td>" + s.id + "</td>" +
      "<td>" + s.name + "</td>" +
      "<td>" + s.className + "</td>" +
      "<td>" + s.semester + "</td>";

    let actions = document.createElement("td");

    let editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "portal-button small";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", function () {
      startEdit(s.id);
    });

    let deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "portal-button small danger";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", function () {
      deleteStudent(s.id);
    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);
    row.appendChild(actions);
    body.appendChild(row);
  }

  if (shown == 0) {
    body.innerHTML = "<tr><td colspan='5'>No students in this list yet.</td></tr>";
  }
  document.getElementById("countText").textContent = shown + " student(s) shown";
}

// UPDATE (step 1): put a student's details into the form
function startEdit(id) {
  let s = students[findIndex(id)];
  editingId = id;

  document.getElementById("regId").value = s.id;
  document.getElementById("regId").readOnly = true;
  document.getElementById("regName").value = s.name;
  document.getElementById("regClass").value = s.className;
  document.getElementById("regSemester").value = s.semester;
  document.getElementById("regEmail").value = s.email;

  document.getElementById("formTitle").textContent = "Update Student " + s.id;
  document.getElementById("saveButton").textContent = "Save Changes";
  document.getElementById("cancelEdit").classList.remove("hidden");
  showMessage("Editing " + s.name + ". Change the details and click Save Changes.", true);
}

function resetForm() {
  editingId = null;
  document.getElementById("registryForm").reset();
  document.getElementById("regId").readOnly = false;
  document.getElementById("formTitle").textContent = "Register a Student";
  document.getElementById("saveButton").textContent = "Register Student";
  document.getElementById("cancelEdit").classList.add("hidden");
}

// DELETE
function deleteStudent(id) {
  let index = findIndex(id);
  if (confirm("Delete " + students[index].name + " from the registry?")) {
    students.splice(index, 1);
    saveStudents();
    if (editingId == id) {
      resetForm();
    }
    showStudents();
    showMessage("Student " + id + " deleted.", true);
  }
}

window.addEventListener("load", function () {
  loadStudents();
  showStudents();

  // CREATE and UPDATE (step 2): the form's submit button
  document.getElementById("registryForm").addEventListener("submit", function (event) {
    event.preventDefault();

    try {
      let id = document.getElementById("regId").value.trim();
      let name = document.getElementById("regName").value.trim();
      let className = document.getElementById("regClass").value;
      let semester = document.getElementById("regSemester").value;
      let email = document.getElementById("regEmail").value.trim();

      if (!/^\d{4,6}$/.test(id)) {
        throw new Error("Student ID must be 4 to 6 digits.");
      }
      if (!/^[A-Za-z' -]{3,}$/.test(name)) {
        throw new Error("Enter the full name (letters only).");
      }
      if (className == "" || semester == "") {
        throw new Error("Choose a class and a semester.");
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw new Error("Enter a valid guardian email address.");
      }

      let student = { id: id, name: name, className: className, semester: semester, email: email };

      if (editingId == null) {
        // CREATE: the ID must not already exist
        if (findIndex(id) != -1) {
          throw new Error("Student ID " + id + " is already registered.");
        }
        students.push(student);
        showMessage(name + " registered.", true);
      } else {
        students[findIndex(editingId)] = student;
        showMessage(name + "'s profile updated.", true);
      }

      saveStudents();
      resetForm();
      showStudents();
    } catch (error) {
      showMessage(error.message, false);
    }
  });

  document.getElementById("cancelEdit").addEventListener("click", function () {
    resetForm();
    showMessage("Edit cancelled.", true);
  });

  document.getElementById("cohortFilter").addEventListener("change", showStudents);
});
