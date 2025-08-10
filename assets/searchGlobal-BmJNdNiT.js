import{a as i,s as r,f as n,g,c as u,t as d,m as h}from"./public-iSzLbUbl.js";localStorage.getItem("count");const v=async()=>{let s=g("resultSearch");const t=document.getElementById("serach-result"),l=document.getElementById("search-title"),{data:o,error:a}=await i.from("tours").select("*").ilike("name",`%${s}%`);s===""||!o.length?(t.insertAdjacentHTML("beforeend",`
            <div class="flex items-center w-max p-4 mb-4 text-sm text-red-800 border border-red-300 rounded-lg bg-red-50>
                <svg class="shrink-0 inline w-8 h-8 me-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM9.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 15H8a1 1 0 0 1 0-2h1v-3H8a1 1 0 0 1 0-2h2a1 1 0 0 1 1 1v4h1a1 1 0 0 1 0 2Z"/>
                </svg>
                <span class="sr-only">Info</span>
                <div>
                    <span class="font-medium text-xl">جستجوی <span class = "font-iranBlack text-2xl">${s}</span> یافت نشد! <span>لطفا واژه های دیگری برای جستجو پیدا کنید</span> </span> 
                </div>
                </div>
            `),t.className=" flex justify-center"):(t.className="grid grid-cols-12 gap-y-3 gap-x-3 justify-items-center",o.forEach(e=>{t.insertAdjacentHTML("beforeend",`
                <div
                    class="relative col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-3xl border-gray-300 px-3 xl:px-4 py-2 xl:py-3">
                    <div>
                        <a href="tourDetails.html?id=${e.id}" class="">
                            <img class="rounded-3xl" src="${e.picture}" alt="${e.name}">
                        </a>
                        <div class="flex justify-between items-center my-2.5">
                            <h3 class="text-xl font-iranSemi">${e.name}</h3>
                            <div>
                                <span class="flex items-center gap-x-1">
                                    <img class="w-6 h-6" src="/images/icon/icons8-star-48.png" alt="">
                                    <span class="text-xl text-[#404040] font-iranSemi">${u(e.score)}</span>
                                </span>
                            </div>
                        </div>
                        <span class="text-[#404040] text-opacity-60 font-iranSemi">${d(e.howDay)} روز و ${d(e.howNight)} شب</span>
                        <div class="flex justify-between items-center my-2.5">
                             ${Number(e.offer)>0?`
                            <div class="flex flex-col justify-start">
                                <div class="flex items-center">
                                    <span class="text-xl font-iranSemi text-black opacity-40 line-through">${n(e.price)}</span>
                                    <span class="text-black text-opacity-40 pr-1">هر فرد</span>
                                </div>
                                <div>
                                    <span class="text-xl font-iranSemi text-[#5264FF]">${n(e.price-e.price*Number(e.offer)/100)}</span>
                                    <span class="text-black text-opacity-40">هر فرد</span>
                                </div>
                            </div>
                        `:`
                            <div>
                                <span class="text-xl font-iranSemi">${n(e.price)}</span>
                                <span class="text-black text-opacity-40">هر فرد</span>
                            </div>
                        `}
                            <div onclick = "handleBasketClick(${e.id})"
                                class="w-12 xl:w-14 h-12 xl:h-14 bg-[#5264FF] hover:opacity-85 transition-opacity rounded-full flex justify-center items-center cursor-pointer">
                                <svg class="w-8 h-8 text-white">
                                    <use href="#plus"></use>
                                </svg>
                            </div>
                        </div>
                    </div>
                    ${Number(e.offer)>0?`  
                      <div class="absolute top-[14px] right-5">
                                <img class="relative md:[83px] w-16" src="/images/image/Vector.png" alt="">
                                <div
                                    class="flex flex-col justify-center items-center text-white bottom-[7px] right-3 md:bottom-[7px] md:right-[11px] absolute">
                                    <span class="font-iranBold text-lg md:text-xl">${d(Number(e.offer))}%</span>
                                    <span class="text-sm md:text-base">تخفیف</span>
                                </div>
                            </div>
                      `:""}
                    
                </div>
            `)})),l.textContent=`نتیجه جستجوی ${s} :`},w=async s=>{const t=document.getElementById("orders"),{data:l,error:o}=await i.auth.getSession(),a=l.session?.user.id;if(!a){await r("برای افزودن تور به سبد خرید، لطفاً ابتدا وارد حساب کاربری خود شوید.","error","باشه");return}const{data:e,error:y}=await i.from("orders").select("id, isPaid, quantity").eq("user_id",a).eq("tour_id",s).eq("isPaid",!1).single();if(e)r("این تور از قبل در صف انتظار میباشد","error","سفارش‌ها").isConfirmed&&(location.href="/order.html");else if((await r("تور مورد نظر با موفقیت به سبد خرید شما اضافه شد","success","باشه")).isConfirmed){const{data:m,error:p}=await i.from("tours").select("*").eq("id",s).single();if(p||!m){console.error("خطا در دریافت اطلاعات تور:",p?.message||"اطلاعات تور پیدا نشد."),await r("خطا در دریافت اطلاعات تور!","error","باشه");return}const{data:b,error:x}=await i.from("orders").insert([{user_id:a,tour_id:m.id,quantity:1,isPaid:!1}]).select("*").single();if(x){console.error("خطا در افزودن تور به سبد خرید:",x.message),await r("خطا در ثبت سفارش جدید در سبد خرید.","error","باشه");return}if(a){let c=Number(localStorage.getItem("count"))||0;c++,localStorage.setItem("count",c.toString()),t.textContent=n(c)}else localStorage.setItem("count",0)}};window.handleBasketClick=w;window.addEventListener("DOMContentLoaded",()=>{const s=document.getElementById("orders");h(),s.textContent=n(localStorage.getItem("count")),v()});
