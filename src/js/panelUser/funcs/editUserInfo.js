import { supabase } from "../../../../lib/supabaseClient"
import { formatPriceInPersian, showSwal } from "../../funcs/public.js";

const nameInput = document.getElementById("name")
const phoneInput = document.getElementById("phoneInput")
const emailInput = document.getElementById("email")

const getUserInfo = async () => {

    const { data: { user }, error: authError } = await supabase.auth.getUser();


    const { data: userInfo, err: err } = await supabase.from("profile").select('*').eq("id", user.id).single()

    nameInput.value = userInfo.name;
    phoneInput.value = formatPriceInPersian(userInfo.phoneNumber.trim()); 
    emailInput.value = userInfo.email;


}

const editUserInfo = async () => {
    const { data: { user }, error: authError } = await supabase.auth.getUser();


    const { data: userInfo, error: err } = await supabase.from("profile").update({
        name: nameInput.value,
        phoneNumber: phoneInput.value,
        email: emailInput.value
    }).eq("id", user.id)

    if (!err) {
        const swalResult = await showSwal("اطلاعات مورد نظر با موفقیت بروز شد", "success", "باشه");

        if(swalResult.isConfirmed)
                location.href = "/index.html"
        return;
    }
}

export {
    getUserInfo, editUserInfo
}