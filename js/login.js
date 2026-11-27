const accounts = [
  { username: "admin",   password: "Admin@123",   role: "admin",   roleName: "Administrator", home: "admin/registry.html" },
  { username: "teacher", password: "Teacher@123", role: "teacher", roleName: "Teacher",       home: "teacher/grade-entry/index.html" },
  { username: "viewer",  password: "Viewer@123",  role: "viewer",  roleName: "Viewer",        home: "viewer/search.html" }
];

function showLoginMessage(text, isSuccess) {
  let box = document.getElementById("loginMessage");
  box.textContent = text;
  if (isSuccess) {
    box.className = "message success";
  } else {
    box.className = "message error";
  }
}

window.addEventListener("load", function () {
  // If a protected page sent the user here, explain why
  if (window.location.search.indexOf("denied=1") != -1) {
    showLoginMessage("Please log in with an account that can view that page.", false);
  }

  document.getElementById("loginForm").addEventListener("submit", function (event) {
    event.preventDefault();

    let username = document.getElementById("username").value.trim().toLowerCase();
    let password = document.getElementById("password").value;

    // Username: letters only
    if (!/^[a-z]+$/.test(username)) {
      showLoginMessage("Enter a username using letters only.", false);
      return;
    }
    if (password == "") {
      showLoginMessage("Enter your password.", false);
      return;
    }

    let found = null;
    for (let i = 0; i < accounts.length; i++) {
      if (accounts[i].username == username && accounts[i].password == password) {
        found = accounts[i];
      }
    }

    if (found == null) {
      showLoginMessage("Incorrect username or password.", false);
      return;
    }

    let user = { username: found.username, role: found.role, roleName: found.roleName };
    sessionStorage.setItem("portalUser", JSON.stringify(user));

    showLoginMessage("Welcome, " + found.roleName + ". Opening your page...", true);

    window.location.href = found.home;
  });
});
