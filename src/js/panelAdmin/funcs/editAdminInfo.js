import { supabase } from "../../../../lib/supabaseClient"
import { formatPriceInPersian, showSwal } from "../../funcs/public"

const nameInput = document.getElementById("name-inputt")
const phoneInput = document.getElementById("phone-inputt")
const emailInput = document.getElementById("email-inputt")

const getAdminInfo = async () => {
    try {
        const { data: { user }, error: authErr } = await supabase.auth.getUser();

        if (!user || authErr) {
            console.error("کاربر وارد نشده یا خطایی در احراز هویت رخ داده است.");
            return;
        }

        const { data: getInfo, error } = await supabase.from("profile").select("*").eq("id", user.id).single();

        if (error || !getInfo) {
            console.error("خطا در دریافت اطلاعات پروفایل:", error?.message || "پروفایلی برای کاربر یافت نشد.");
            return;
        }
        
        if (nameInput && phoneInput && emailInput) {
            nameInput.value = getInfo.name.trim();
            phoneInput.value = getInfo.phoneNumber.trim();
            emailInput.value = getInfo.email.trim();
        } else {
            console.error("یکی از المان‌های ورودی (nameInput, phoneInput, emailInput) در HTML یافت نشد.");
        }

    } catch (err) {
        console.error("خطای کلی در تابع getAdminInfo:", err.message);
    }
};

const updateAdminInfo = async () => {
    try {
        const { data: { user }, error: authErr } = await supabase.auth.getUser();

        if (!user || authErr) {
            throw new Error("کاربر وارد نشده است.");
        }
        
        let adminInfo = {
            name: nameInput.value.trim(),
            email: emailInput.value.trim(),
            phoneNumber: phoneInput.value.trim()
        };

        const { data, error } = await supabase.from("profile").update(adminInfo).eq("id", user.id).single();

        if (error) {
            console.error("خطا در به‌روزرسانی اطلاعات:", error.message);
            throw new Error(`خطا در به‌روزرسانی اطلاعات: ${error.message}`);
        }

        const swalResult = await showSwal("اطلاعات شما با موفقیت بروز شد!", "success", "باشه");
        
        if (swalResult.isConfirmed) { 
            await getAdminInfo();
        }

    } catch (error) {
        await showSwal(error.message, "error", "باشه");
    }
};

export {
    getAdminInfo, updateAdminInfo
}