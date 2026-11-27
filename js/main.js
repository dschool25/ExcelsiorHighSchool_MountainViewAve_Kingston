window.addEventListener("load", function () {
  let menuButton = document.querySelector(".menu-toggle");
  let nav = document.querySelector(".main-nav");

  if (menuButton != null && nav != null) {
    menuButton.addEventListener("click", function () {
      nav.classList.toggle("open");
      let isOpen = nav.classList.contains("open");
      menuButton.setAttribute("aria-expanded", isOpen);
    });
  }

  let yearSpan = document.getElementById("year");
  if (yearSpan != null) {
    yearSpan.textContent = new Date().getFullYear();
  }

  let contactForm = document.getElementById("contact-form");
  if (contactForm != null) {
    contactForm.addEventListener("submit", checkContactForm);
  }
});

// Check the contact form before "sending" it
function checkContactForm(event) {
  event.preventDefault();

  let name = document.getElementById("name").value.trim();
  let email = document.getElementById("email").value.trim();
  let subject = document.getElementById("subject").value.trim();
  let message = document.getElementById("message").value.trim();
  let feedback = document.getElementById("form-feedback");

  let namePattern = /^[A-Za-z' -]{3,}$/;
  let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!namePattern.test(name)) {
    feedback.textContent = "Please enter your full name (letters only, at least 3).";
    feedback.className = "form-feedback error";
  } else if (!emailPattern.test(email)) {
    feedback.textContent = "Please enter a valid email address.";
    feedback.className = "form-feedback error";
  } else if (subject == "" || message == "") {
    feedback.textContent = "Please fill in the subject and message.";
    feedback.className = "form-feedback error";
  } else {
    feedback.textContent = "Thank you, " + name + ". Your message has been sent.";
    feedback.className = "form-feedback success";
    event.target.reset();
  }
}
