import { userSignup, setupUser } from "./funcs/register.js";



// مشکل 1: در فایل register.js
// قبل از اضافه کردن event listener چک کنید المنت وجود داره یا نه

window.addEventListener("DOMContentLoaded", () => {
  const registerBtn = document.getElementById("register-btn")
  
  // چک کنید المنت وجود داره
  if (registerBtn) {
    registerBtn.addEventListener("click", (e) => {
      e.preventDefault()
      userSignup()
    })
  }

  setupUser()
})

// مشکل 2: برای toggle password icons
const togglePasswordIcons = document.querySelectorAll(".toggle-password");

if (togglePasswordIcons.length > 0) {
  togglePasswordIcons.forEach(icon => {
    icon.addEventListener("click", () => {
      const parentDiv = icon.closest(".relative");
      const passwordInput = parentDiv?.querySelector("input");
      const eyeSlashIcon = parentDiv?.querySelector(".eye-slash");
      const eyeIcon = parentDiv?.querySelector(".eye");

      if (passwordInput && eyeSlashIcon && eyeIcon) {
        const isPasswordType = passwordInput.type === "password";
        passwordInput.type = isPasswordType ? "text" : "password";

        if (isPasswordType) {
          eyeSlashIcon.classList.add("hidden");
          eyeIcon.classList.remove("hidden");
        } else {
          eyeSlashIcon.classList.remove("hidden");
          eyeIcon.classList.add("hidden");
        }
      }
    });
  });
}