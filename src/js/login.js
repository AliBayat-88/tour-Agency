import { userLogin, handleLoginValudation } from "./funcs/login.js";
import {  showSwal } from "./funcs/public.js";
import { managePasswordInputes } from "./funcs/register.js";

window.addEventListener("DOMContentLoaded", () => {
   const loginBtn = document.getElementById("login-btn")
    // المان‌ها را فقط یک بار در اینجا پیدا می‌کنیم
    const emailInput = document.getElementById("email")
    const passwordInput = document.getElementById("password") 
    
    if (!loginBtn || !emailInput || !passwordInput) {
        console.error("Required login elements not found! Check your HTML IDs.");
        return; // اگر المان‌ها پیدا نشدند، از تابع خارج شوید
    }

    loginBtn.addEventListener("click", e => {
        const email = emailInput.value.trim();
        const password = passwordInput.value.trim();

        if (handleLoginValudation(email)) { 
            e.preventDefault()
            userLogin(email, password) 
        } else {
            showSwal("رمز عبور یا ایمیل معتبر نمیباشد!"  , "error" , "تلاش دوباره")
        }
    

    managePasswordInputes()

})

})
