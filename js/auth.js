// Get the signed-in user, or null if nobody is signed in
function getUser() {
  try {
    let saved = sessionStorage.getItem("portalUser");
    if (saved == null) {
      return null;
    }
    return JSON.parse(saved);
  } catch (error) {
    return null;
  }
}

let loginPage = "../login.html";

// Send the user to the login page if they are not allowed on this page.
function requireRole(roles, loginPath) {
  if (loginPath != undefined) {
    loginPage = loginPath;
  }
  let user = getUser();

  if (user == null || roles.indexOf(user.role) == -1) {
    window.location.href = loginPage + "?denied=1";
    return false;
  }
  return true;
}

// Show who is logged in and make the Log Out button work
window.addEventListener("load", function () {
  let user = getUser();
  let who = document.getElementById("whoAmI");
  if (user != null && who != null) {
    who.textContent = "Signed in as " + user.username + " (" + user.roleName + ")";
  }

  let logoutButton = document.getElementById("logoutButton");
  if (logoutButton != null) {
    logoutButton.addEventListener("click", function () {
      sessionStorage.removeItem("portalUser");
      window.location.href = loginPage;
    });
  }
});
