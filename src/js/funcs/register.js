import { supabase } from "../../../lib/supabaseClient.js";
import { toPersianDigits, convertScoreToPersian, convertNumberToPersianWithComma, formatPriceInPersian, showSwal } from "./public.js";



const userBtn = document.querySelectorAll(".user-btn");
const userPanelElements = document.querySelectorAll(".user-panel");

const setupUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
        userPanelElements.forEach(userPanel => {
            userPanel.textContent = 'حساب کاربری';
        });

        userBtn.forEach(btn => {
            btn.addEventListener("click", async (e) => {
                e.preventDefault(); 

                const { data: profile } = await supabase
                    .from("profile")
                    .select("isAdmin")
                    .eq("id", user.id)
                    .single();

                if (profile && profile.isAdmin) {
                    location.href = "/panelAdmin/index.html";
                } else {
                    location.href = "/panelUser/orders.html";
                }
            });
        });
    } else {
        userPanelElements.forEach(userPanel => {
            userPanel.textContent = 'ورود / ثبت نام';
        });

        userBtn.forEach(btn => {
            btn.addEventListener("click", () => {
                location.href = "/login.html";
            });
        });
    }
};

const userSignup = async () => {
    const phoneInput = document.getElementById("phone");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const userNameInput = document.getElementById("userName");

    const name = userNameInput.value.trim();
    const phoneNumber = phoneInput.value.trim();
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    const { data: authData, error: authError } = await supabase.auth.signUp({
        email: email,
        password: password,
        options: {
            data: {
                userName: name,
                phoneNumber: phoneNumber
            }
        }
    });


    if (authError) {
        console.error('خطا در ثبت نام کاربر:', authError.message);
        showSwal('ثبت نام ناموفق:' +  authError.message , "error" , "باشه")
        return;
    }

    if (authData.user) {
        const { data: profileData, error: profileError } = await supabase.from("profile").insert([{
            id: authData.user.id,
            name: name,
            phoneNumber: phoneNumber,
            email: email
        }]);

        if (profileError) {
            console.error('خطا در ذخیره پروفایل کاربر:', profileError.message);
            await showSwal('ثبت نام با موفقیت انجام شد، اما در ذخیره اطلاعات پروفایل خطا رخ داد: ' + profileError.message , "warning" , "تلاش دوباره");
            return
        }

        await showSwal('ثبت نام با موفقیت انجام شد و پروفایل شما ایجاد شد!' , "success" , "رفتن به خانه");
        location.href = "index.html"; 
    }
};

const managePasswordInputes = async () => {
    const togglePasswordIcons = document.querySelectorAll(".toggle-password");

if (togglePasswordIcons.length > 0) {
  togglePasswordIcons.forEach(icon => {
    icon.addEventListener("click", () => {
      const parentDiv = icon.closest(".relative");
      const passwordInput = icon.closest(".relative").querySelector('input[type="password"], input[type="text"]');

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
}


export {
    setupUser, userSignup,managePasswordInputes
}