import { supabase } from "../../../lib/supabaseClient.js";
import { showSwal } from "./public.js";




const userLogin = async () => {
    const emailInput = document.getElementById("email")
const passwordInput = document.getElementById("password") 

    let email = emailInput.value.trim();
    let password = passwordInput.value.trim();

    const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
    });
    
    if (error) {
        console.error("خطا در ورود:", error.message);
        await showSwal("نام کاربری یا رمز عبور اشتباه است.", "error", "باشه");
        return;
    }

    if (data && data.user) {
        const { data: profile, error: profileError } = await supabase
            .from("profile")
            .select("is_blocked") 
            .eq("id", data.user.id)
            .single();

        if (profileError) {
            console.error("خطا در دریافت اطلاعات پروفایل:", profileError.message);
            await showSwal("خطا در دریافت اطلاعات کاربر.", "error", "باشه");
            await supabase.auth.signOut();
            return;
        }

        if (profile?.is_blocked) {
            await supabase.auth.signOut();
            await showSwal("حساب کاربری شما مسدود شده است.", "error", "باشه");
            return;
        }
        let swalResult = await showSwal("با موفقیت وارد شدید", "success", "باشه");
        if (swalResult.isConfirmed) {
            location.href = "/index.html";
        }
    }
}

const handleLoginValudation = () => {
    const emailInput = document.getElementById("email")

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return (emailRegex.test(emailInput.value.trim()))
}

const checkUserStatus = async () => {
    const { data: { user }, error: authError } = await supabase.auth.getUser();


    const { data: profile, error: profileError } = await supabase
        .from("profile")
        .select("is_blocked")
        .eq("id", user.id)
        .single();
    
    if (profileError) {
        console.error("خطا در دریافت اطلاعات پروفایل:", profileError.message);
        await supabase.auth.signOut();
        window.location.href = "/login.html";
        return;
    }

    if (profile?.is_blocked) {
        await supabase.auth.signOut();
        await showSwal("حساب کاربری شما مسدود است.", "error", "باشه");
        window.location.href = "/login.html";
        return;
    }
};

export {
    userLogin,handleLoginValudation,checkUserStatus
}