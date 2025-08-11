import { manageSearchInputes } from "./funcs/public.js";
import { userSignup, setupUser, managePasswordInputes } from "./funcs/register.js";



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
  managePasswordInputes()
})


