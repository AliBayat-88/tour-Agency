import"./main-DlnjkPKj.js";import{s as l,m as u}from"./tours-DvJjMD2i.js";import{a,f,s as r}from"./public-iSzLbUbl.js";const i=document.getElementById("comment-list"),c=async()=>{const{data:m,error:p}=await a.from("comments").select("*");m.forEach((t,e)=>{i.insertAdjacentHTML("beforeend",`
                <tr class="child:text-lg">
                <td class="p-3 text-center">${f(e++)}</td>
                <td class="p-3 text-center"><span>${t.name}</span></td>
                <td class="p-3 text-center">
                    <button data-comment-id="${t.id}" type="button" class="show-comment text-white bg-primary hover:opacity-70 focus:outline-none focus:ring-4 rounded-full text-lg transition-opacity px-5 py-2.5 text-center">پیام</button>
                </td>
                <td class="p-3 text-center">
                    <button data-comment-id="${t.id}" type="button" class="confirm-btn text-white bg-green-600 hover:opacity-70 focus:outline-none focus:ring-4 rounded-full text-lg transition-opacity px-5 py-2.5 text-center">تایید</button>
                </td>
                <td class="p-3 text-center">
                   <button data-comment-id="${t.id}" type="button" class="remove-btn text-white bg-red-500 hover:bg-red-600 transition-colors focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">رد</button>
                </td>
            </tr>
            `)}),document.querySelectorAll(".show-comment").forEach(t=>{t.addEventListener("click",async e=>{let n=e.target.dataset.commentId;const{data:s,error:o}=await a.from("comments").select("*").eq("id",n);await swal.fire({title:"متن پیام",icon:"info",html:`
        <div class="swal-custom-content text-justify leading-8 font-iranBold">
            ${s[0].body}
        </div>
    `,confirmButtonText:"مشاهده کردم",confirmButtonColor:"#5264FF",customClass:{popup:"swal-custom-popup rounded-[60px]",title:"swal-custom-title font-hiraBold text-primary",confirmButton:"swal-custom-button font-iranSemi"},showClass:{popup:"animate__animated animate__zoomIn"},hideClass:{popup:"animate__animated animate__zoomOut"}})})}),document.querySelectorAll(".confirm-btn").forEach(t=>{t.addEventListener("click",async e=>{let n=e.target.dataset.commentId;const{data:s}=await a.from("comments").update({is_approved:!0}).eq("id",n).single();(await r("با موفقیت دیدگاه کاربر تایید شد","success","باشه")).isComfirmed&&await c()})});const d=document.querySelectorAll(".remove-btn");try{d.forEach(t=>{t.addEventListener("click",async e=>{let n=e.target.dataset.commentId;const{data:s,error:o}=await a.from("comments").delete().eq("id",n).single();if(o&&o)throw onsole.error("خطا در به‌روزرسانی اطلاعات:",o.message),new Error(`خطا در به‌روزرسانی اطلاعات: ${o.message}`);(await r("دیدگاه کاربر با موفقیت رد شد. ","success","باشه")).isConfirmed&&(i.textContent="",await c())})})}catch{await r(error.message,"error","باشه")}};window.addEventListener("DOMContentLoaded",()=>{c(),l()});u();
