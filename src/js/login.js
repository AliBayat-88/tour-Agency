import { userLogin, handleLoginValudation } from "./funcs/login.js";
import {  showSwal } from "./funcs/public.js";
import { managePasswordInputes } from "./funcs/register.js";

window.addEventListener("DOMContentLoaded", () => {
    const loginBtn = document.getElementById("login-btn")

    loginBtn.addEventListener("click", e => {
        if (handleLoginValudation()) {
            e.preventDefault()
            userLogin()
        } else {
            showSwal("رمز عبور یا ایمیل معتبر نمیباشد!"  , "error" , "تلاش دوباره")
        }

    })
    
    console.log(passwordInput);

    managePasswordInputes()

})


