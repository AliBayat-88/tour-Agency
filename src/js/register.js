import { userSignup, setupUser } from "./funcs/register.js";



window.addEventListener("DOMContentLoaded", () => {
  const registerBtn = document.getElementById("register-btn")
  setupUser()

  registerBtn.addEventListener("click", (e) => {
    e.preventDefault()
    userSignup()
  })

  


})

const togglePasswordIcons = document.querySelectorAll(".toggle-password");

  togglePasswordIcons.forEach(icon => {
    icon.addEventListener("click", () => {
      const parentDiv = icon.closest(".relative");
      const passwordInput = parentDiv.querySelector("input");
      const eyeSlashIcon = parentDiv.querySelector(".eye-slash");
      const eyeIcon = parentDiv.querySelector(".eye");

      const isPasswordType = passwordInput.type === "password";
      passwordInput.type = isPasswordType ? "text" : "password";

      if (isPasswordType) {
        eyeSlashIcon.classList.add("hidden");
        eyeIcon.classList.remove("hidden");
      } else {
        eyeSlashIcon.classList.remove("hidden");
        eyeIcon.classList.add("hidden");
      }
    });
  });