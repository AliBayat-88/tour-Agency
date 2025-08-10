import"./main-DlnjkPKj.js";import{s as b,m as x}from"./tours-DvJjMD2i.js";import{a as c,f as u,s as a}from"./public-iSzLbUbl.js";const d=document.getElementById("users-list"),f=async()=>{const{data:e,error:s}=await c.from("profile").select("*");e.forEach((r,o)=>{d.insertAdjacentHTML("beforeend",`
                <tr class="child:text-lg">
                <td class="p-3 text-center">${u(o++)}</td>
                <td class="p-3 text-center"><span>${r.name}</span></td>
                <td class="p-3 text-center">${r.email}</td>
                <td class="p-3 text-center">${u(r.phoneNumber)}</td>
                <td class="p-3 text-center">${r.isAdmin?"ادمین":"کاربر"}</td>
                <td class="p-3 text-center">
                    <button data-user-id="${r.id}" type="button" class="change-role-btn text-white bg-primary hover:opacity-70 focus:outline-none focus:ring-4 rounded-full text-lg transition-opacity px-5 py-2.5 text-center">تغییر نقش</button>
                </td>
                <td class="p-3 text-center">
                   <button data-user-id="${r.id}" type="button" class="block-btn text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">مسدود</button>
                </td>
                <td class="p-3 text-center">
                   <button data-user-id="${r.id}" type="button" class="remove-btn text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">حذف</button>
                </td>
            </tr>
            `)}),document.querySelectorAll(".remove-btn").forEach(r=>{r.addEventListener("click",o=>{let i=o.target.dataset.userId;g(i)})}),document.querySelectorAll(".block-btn").forEach(r=>{r.addEventListener("click",o=>{let i=o.target.dataset.userId;m(i)})}),document.querySelectorAll(".change-role-btn").forEach(r=>{r.addEventListener("click",o=>{o.target.classList.add("bg-red-600");let i=o.target.dataset.userId;p(i)})})},h=async e=>{d.textContent="",e&&e.length?e.forEach((n,r)=>{d.insertAdjacentHTML("beforeend",`
                <tr class="isBlock child:text-lg">
                <td class="p-3 text-center">${u(r++)}</td>
                <td class="p-3 text-center"><span>${n.name}</span></td>
                <td class="p-3 text-center">${n.email}</td>
                <td class="p-3 text-center">${u(n.phoneNumber)}</td>
                <td class="p-3 text-center">${n.isAdmin!==!0?"کاربر":"ادمین"}</td>
                <td class="p-3 text-center">
                    <button data-user-id="${n.id}" type="button" class="change-role-btn text-white bg-primary hover:opacity-70 focus:outline-none focus:ring-4 rounded-full text-lg transition-opacity px-5 py-2.5 text-center">تغییر نقش</button>
                </td>
                <td class="p-3 text-center">
                   <button data-user-id="${n.id}" type="button" class="block-btn text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">مسدود</button>
                </td>
                <td class="p-3 text-center">
                   <button data-user-id="${n.id}"  type="button" class="remove-btn text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">حذف</button>
                </td>
            </tr>
            `)}):d.insertAdjacentHTML("beforeend",`
                 <tr >
                    <span class = "text-xl inline-flex rounded-xl p-2.5 m-2.5 text-red-600 border-2 border-red-500">کاربری یافت نشد!</span>
                </tr>
            `),document.querySelectorAll(".remove-btn").forEach(n=>{n.addEventListener("click",r=>{let o=r.target.dataset.userId;g(o)})}),document.querySelectorAll(".block-btn").forEach(n=>{n.addEventListener("click",r=>{let o=r.target.dataset.userId;m(o)})}),document.querySelectorAll(".change-role-btn").forEach(n=>{n.addEventListener("click",r=>{r.target.classList.add("bg-red-600");let o=r.target.dataset.userId;p(o)})})},g=async e=>{if(!e){await a("شناسه کاربر معتبر نیست!","error","باشه");return}const{data:s,error:t}=await c.from("profile").delete().eq("id",e).single();if(t){console.error("خطا در حذف کاربر:",t.message),await a(`خطا در حذف کاربر: ${t.message}`,"error","باشه");return}(await a("کاربر با موفقیت حذف شد","success","باشه")).isConfirmed&&(d.textContent="",await f())},w=async e=>{const{data:s,error:t}=await c.from("profile").select("*"),l=s.filter(n=>n.name.includes(e));h(l)},m=async e=>{document.querySelectorAll(".isBlock");try{if(!e){await a("شناسه کاربر معتبر نیست!","error","باشه");return}const{data:s}=await c.from("profile").select("*").eq("id",e);if(s[0].is_blocked){const{error:t}=await c.from("profile").update({is_blocked:!1}).eq("id",e).single();if(t)throw console.error("خطا در مسدود کردن کاربر:",t.message),new Error(`خطا در مسدود کردن کاربر: ${t.message}`);await a("کاربر با موفقیت از مسدودیت در آمد","success","باشه")}else{const{error:t}=await c.from("profile").update({is_blocked:!0}).eq("id",e).single();if(t)throw console.error("خطا در مسدود کردن کاربر:",t.message),new Error(`خطا در مسدود کردن کاربر: ${t.message}`);let l=await a("کاربر با موفقیت مسدود شد","success","باشه")}d.textContent="",await f()}catch(s){await a(s.message,"error","باشه")}},p=async e=>{try{if(!e){await a("شناسه کاربر معتبر نیست!","error","باشه");return}const{data:s}=await c.from("profile").select("*").eq("id",e);if(s[0].isAdmin){const{error:t}=await c.from("profile").update({isAdmin:!1}).eq("id",e).single();if(t)throw console.error("خطا در مسدود کردن کاربر:",t.message),new Error(`خطا در مسدود کردن کاربر: ${t.message}`)}else{const{error:t}=await c.from("profile").update({isAdmin:!0}).eq("id",e).single();if(t)throw console.error("خطا در مسدود کردن کاربر:",t.message),new Error(`خطا در مسدود کردن کاربر: ${t.message}`)}await a("کاربر با موفقیت تغییر نقش پیدا کرد","success","باشه"),d.textContent="",await f()}catch(s){await a(s.message,"error","باشه")}};window.addEventListener("DOMContentLoaded",()=>{b();const e=document.getElementById("search-user-list");f(),e.addEventListener("input",s=>{w(s.target.value)})});x();
