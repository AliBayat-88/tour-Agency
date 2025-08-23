import { supabase } from "../../../../lib/supabaseClient"
import { formatPriceInPersian, showSwal } from "../../funcs/public.js";

const nameInput  = document.getElementById("name");
const phoneInput = document.getElementById("phoneInput");
const emailInput = document.getElementById("email");

const nameContainer  = document.querySelector(".name.input");
const phoneContainer = document.querySelector(".price.input");
const emailContainer = document.querySelector(".number.input");

const submitBtn = document.getElementById("create-new-user-info");

function toggleInputSkeleton(container, inputEl, on = true) {
  if (!container || !inputEl) return;
  if (on) {
    container.classList.add("loading");
    inputEl.setAttribute("disabled", "disabled");
    if (!container.querySelector(".sk-overlay")) {
      const ov = document.createElement("div");
      ov.className = "sk-overlay";
      container.appendChild(ov);
    }
  } else {
    container.classList.remove("loading");
    inputEl.removeAttribute("disabled");
    const ov = container.querySelector(".sk-overlay");
    if (ov) ov.remove();
  }
}

function startFormSkeleton() {
  toggleInputSkeleton(nameContainer,  nameInput,  true);
  toggleInputSkeleton(phoneContainer, phoneInput, true);
  toggleInputSkeleton(emailContainer, emailInput, true);
}

function stopFormSkeleton() {
  toggleInputSkeleton(nameContainer,  nameInput,  false);
  toggleInputSkeleton(phoneContainer, phoneInput, false);
  toggleInputSkeleton(emailContainer, emailInput, false);
}


function setFieldError(container, msg) {
  const span = container?.querySelector(".error-message");
  if (span) span.textContent = msg || "";
}

 const getUserInfo = async () => {
  startFormSkeleton();
  setFieldError(nameContainer,  "");
  setFieldError(phoneContainer, "");
  setFieldError(emailContainer, "");

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new Error("برای مشاهده اطلاعات، ابتدا وارد حساب شوید.");
    }

    const { data: userInfo, error: profileErr } = await supabase
      .from("profile")
      .select("*")
      .eq("id", user.id)
      .single();

    if (profileErr) {
      console.warn("Profile not found or error:", profileErr);
      nameInput.value  = "";
      phoneInput.value = "";
      emailInput.value = user?.email ?? "";
    } else {
      nameInput.value  = userInfo?.name ?? "";
      phoneInput.value = (userInfo?.phoneNumber ?? "").trim();
      emailInput.value = userInfo?.email ?? user?.email ?? "";
    }
  } catch (err) {
    console.error(err);
    setFieldError(nameContainer, err?.message || "خطا در دریافت اطلاعات.");
  } finally {
    stopFormSkeleton();
  }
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