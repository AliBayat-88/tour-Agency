import{a as o,s as n,f as i,c as v,t as u,g as h,m as E}from"./public-iSzLbUbl.js";import"./index-BfIsfNOD.js";let y=document,b=null,w=0;localStorage.getItem("count");const c=y.getElementById("all-tours-wrapper"),k=`
    <div class="skeleton-item col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-3xl border-gray-300 px-3 xl:px-4 py-2 xl:py-3 animate-pulse">
        <div>
            <div class="h-48 rounded-3xl bg-gray-200 dark:bg-gray-700"></div>
            
            <div class="flex justify-between items-center my-2.5">
                <div class="h-6 w-3/4 rounded-md bg-gray-200 dark:bg-gray-700"></div>
                <div class="h-6 w-1/4 rounded-md bg-gray-200 dark:bg-gray-700"></div>
            </div>
            
            <div class="h-4 w-1/2 rounded-md bg-gray-200 dark:bg-gray-700"></div>

            <div class="flex justify-between items-center my-2.5">
                <div class="flex flex-col justify-start">
                    <div class="h-6 w-[280px] rounded-md bg-gray-200 dark:bg-gray-700 mb-2"></div>
                    <div class="h-6 w-[280px] rounded-md bg-gray-200 dark:bg-gray-700"></div>
                </div>
                <div class="w-12 xl:w-14 h-12 xl:h-14 rounded-full bg-gray-200 dark:bg-gray-700"></div>
            </div>
            
            <div class="absolute top-[14px] right-5">
                <div class="w-16 h-16 rounded-full bg-gray-200 dark:bg-gray-700"></div>
            </div>
        </div>
    </div>
`,$=async()=>{c.innerHTML="";for(let e=0;e<8;e++)c.insertAdjacentHTML("beforeend",k);let{data:t,error:s}=await o.from("tours").select("*");if(s){console.error("Error fetching tours:",s.message);return}c.textContent="",t.forEach(e=>{c.insertAdjacentHTML("beforeend",`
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
                                <span class="text-xl text-[#404040] font-iranSemi">${v(e.score)}</span>
                            </span>
                        </div>
                    </div>
                    <span class="text-[#404040] text-opacity-60 font-iranSemi">${u(e.howDay)} روز و ${u(e.howNight)} شب</span>
                    
                    <div class="flex justify-between items-center my-2.5">
                        ${Number(e.offer)>0?`
                            <div class="flex flex-col justify-start">
                                <div class="flex items-center">
                                    <span class="text-xl font-iranSemi text-black opacity-40 line-through">${i(e.price)}</span>
                                    <span class="text-black text-opacity-40 pr-1">هر فرد</span>
                                </div>
                                <div>
                                    <span class="text-xl font-iranSemi text-[#5264FF]">${i(e.price-e.price*Number(e.offer)/100)}</span>
                                    <span class="text-black text-opacity-40">هر فرد</span>
                                </div>
                            </div>
                        `:`
                            <div>
                                <span class="text-xl font-iranSemi">${i(e.price)}</span>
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
                                    <span class="font-iranBold text-lg md:text-xl">${u(Number(e.offer))}%</span>
                                    <span class="text-sm md:text-base">تخفیف</span>
                                </div>
                            </div>
                      `:""}
            </div>
        `)})},L=async()=>{const t=y.getElementById("deatails-wrapper"),s=h("id");if(console.log(s),s&&s!==null){let{data:e,error:r}=await o.from("tours").select("*").eq("id",s).single();if(r){console.error("Error fetching tour details:",r.message);return}t.insertAdjacentHTML("beforeend",`
        <div class="flex justify-between mt-10">
          <div class="flex items-center child:text-base sm:child:text-xl tracking-tighter text-slate-600">
            <span id="where-region">تور${e.country==="iran"?"ایرانی":"خارجی"}</span>
            <span>/</span>
            <span id="which-country" class="text-primary font-iranBold">${e.name}</span>
          </div>
          <a href="index.html"
            class="px-2.5 sm:px-6 py-1.5 sm:py-2.5 transition-colors hover:bg-primary hover:text-white border-2 border-primary rounded-3xl flex items-center justify-center text-base sm:text-xl font-hiraRegular gap-x-1.5 sm:gap-x-2.5 text-primary">بازگشت
            به خانه
            <svg class="w-5 sm:w-6 h-5 sm:h-6 stroke-primary group-hover:stroke-white">
              <use href="#arrow-left"></use>
            </svg>
          </a>
        </div>
        <div>
          <div class="relative mt-5">
            <img class="rounded-3xl w-full h-64 sm:h-[500px] lg:h-[750px]" src="/${e.picture}" alt="">
            <div
              class="absolute bottom-3 left-3 flex items-center bg-white rounded-3xl gap-x-2.5 py-1.5 sm:py-2 px-3 sm:px-5">
              <span id="which-country2" class="text-lg sm:text-2xl font-iranBold">${e.name.slice(4)}</span>
              <img id="icon-country" class="w-12 sm:w-16" src="${e.countryIcon}" alt="">
            </div>
          </div>

          <div class="grid grid-cols-12 mt-8 gap-x-3.5 gap-y-10">
            <div class="col-span-12 lg:col-span-8">
              <div class="flex justify-between items-center">
                <div class="flex items-center tracking-tighter child:text-2xl sm:child:text-4xl child:font-iranSemi">
                  <span id="how-day" class="">تور ${i(e.howDay+e.howNight)} روزه ${e.name.slice(4)}</span>
                </div>
                <a href="#"
                  class="w-12 hover:opacity-70 transition-opacity inline-flex justify-center items-center rounded-full bg-gray-400  ">
                  <img class="w-8 my-1.5" src="/images/icon/icons8-add-bookmark-96.png" alt="">
                </a>
              </div>
              <div class="flex tracking-tighter items-center mt-3 child:opacity-65">
                <span>تور ${e.country==="iran"?"داخلی":"خارجی"}</span>
                <span id="which-continent">/تور ${e.continent==="asia"?"آسیا":"اروپا"}</span>
              </div>
              <h2 id="critisize-tour"
                class="font-hiraBold text-center sm:text-right text-3xl mt-8 text-primary line-details-tour-interduce">
                نقد کامل ${e.name}
                :</h2>
              <div class="">
                <div class="flex items-end justify-center sm:justify-normal gap-x-2">
                  <h1 class="font-iranSemi text-2xl">بررسی</h1>
                  <svg class="w-7 h-7 ">
                    <use href="#check"></use>
                  </svg>
                </div>

                <div class="bg-gray-300 p-3.5 rounded-3xl my-6  line-details-tour">
                  <p id="check-tour" class="text-lg text-justify">${e.checkTour}</p>

                </div>
              </div>
              <div class="pt-4">
                <div class="flex items-end justify-center sm:justify-normal gap-x-2 mb-6">
                  <h1 class="font-iranSemi text-2xl">ویژگی ها</h1>
                  <img class="w-7" src="/images/icon/icons8-property-24.png" alt="">
                </div>
                <div class="flex gap-x-7 gap-y-5 items-center flex-wrap line-details-tour">
                  <span class="flex items-center gap-x-1">
                    <img class="w-7" src="/images/icon/icons8-ice-cream-50.png" alt="">
                    تنقلات رایگان
                  </span>
                  <span class="flex items-center gap-x-1">
                    <img class="w-7" src="/images/icon/icons8-insurance-50.png" alt="">
                    بیمه
                  </span>
                  <span class="flex items-center gap-x-1">
                    <img class="w-7" src="/images/icon/icons8-property-24.png" alt="">
                    ناهار رایگان
                  </span>
                  <span class="flex items-center gap-x-1">
                    <svg class="w-7 h-7 ">
                      <use href="#wifi"></use>
                    </svg>
                    وای فای رایگان
                  </span>
                </div>
              </div>
              <div class="pt-9">
                <div class="flex items-end justify-center sm:justify-normal gap-x-2">
                  <h1 class="font-iranSemi text-2xl">برنامه تور(روز به روز)</h1>
                  <img src="/images/icon/icons8-schedule-26.png" alt="">
                </div>
                <div>
                  <div class="flex justify-between items-center line-details-schedule my-4 cursor-pointer rounded-2xl bg-slate-100 px-4 py-3 hover:bg-slate-200 transition-colors duration-300">
                    <span class="text-lg">روز اول</span>
                    <svg class="w-7 h-7 text-primary transition-transform duration-300 toggle-icon">
                      <use href="#chevron-down"></use>
                    </svg>
                  </div>

                  <div class="toggle-content overflow-hidden max-h-0 transition-all duration-500 ease-in-out">
                    <p class="text-zinc-700 py-2">
                      این متن برنامه روز اول است که با کلیک باز یا بسته می‌شود.
                    </p>
                  </div>
                  <div class="flex justify-between items-center line-details-schedule my-4 cursor-pointer rounded-2xl bg-slate-100 px-4 py-3 hover:bg-slate-200 transition-colors duration-300">
                    <span class="text-lg">روز دوم</span>
                    <svg class="w-7 h-7 text-primary transition-transform duration-300 toggle-icon">
                      <use href="#chevron-down"></use>
                    </svg>
                  </div>

                  <div class="toggle-content overflow-hidden max-h-0 transition-all duration-500 ease-in-out">
                    <p class="text-zinc-700 py-2">
                      این متن برنامه روز اول است که با کلیک باز یا بسته می‌شود.
                    </p>
                  </div>
                  <div class="flex justify-between items-center line-details-schedule my-4 cursor-pointer rounded-2xl bg-slate-100 px-4 py-3 hover:bg-slate-200 transition-colors duration-300">
                    <span class="text-lg">روز سوم</span>
                    <svg class="w-7 h-7 text-primary transition-transform duration-300 toggle-icon">
                      <use href="#chevron-down"></use>
                    </svg>
                  </div>

                  <div class="toggle-content overflow-hidden max-h-0 transition-all duration-500 ease-in-out">
                    <p class="text-zinc-700 py-2">
                      این متن برنامه روز اول است که با کلیک باز یا بسته می‌شود.
                    </p>
                  </div>
                  <div class="flex justify-between items-center line-details-schedule my-4 cursor-pointer rounded-2xl bg-slate-100 px-4 py-3 hover:bg-slate-200 transition-colors duration-300">
                    <span class="text-lg">روز چهارم</span>
                    <svg class="w-7 h-7 text-primary transition-transform duration-300 toggle-icon">
                      <use href="#chevron-down"></use>
                    </svg>
                  </div>

                  <div class="toggle-content overflow-hidden max-h-0 transition-all duration-500 ease-in-out">
                    <p class="text-zinc-700 py-2">
                      این متن برنامه روز اول است که با کلیک باز یا بسته می‌شود.
                    </p>
                  </div>

                </div>
              </div>
            </div>
            <div class="col-span-12 lg:col-span-4">
              <div class="bg-white shadow-xl rounded-3xl px-3.5 py-2 border border-slate-200">
                <div class="flex items-center justify-between line-details-price ">
                  <div class="py-1.5 px-4 lg:px-2.5 xl:px-7 flex justify-center items-center bg-[#FF6588] rounded-3xl">
                    <span id="offer-wrapper" class="text-white text-lg xl:text-2xl">${i(Number(e.offer)===0?"بدون تخفیف":`${e.offer}٪`)}</span>
                  </div>
                  <div class="flex items-center tracking-tighter gap-x-1">
                  ${Number(e.offer)>0?`
                    <span class="text-2xl xl:text-2xl font-iranBlack text-[#5264FF]">${i(e.price-e.price*Number(e.offer)/100)}</span>
                    `:`<span class="text-2xl font-iranBlack xl:text-2xl">${i(e.price)}</span>`}

                    <span id="tour-price" class="text-xl xl:text-2xl"> تومان/ </span>
                    <span class="opacity-75">هرفرد</span>
                  </div>
                </div>
                <div class="mt-6 flex justify-between">
                  <div class="flex flex-col gap-y-1.5">
                    <span class="inline-block pr-6">تاریخ شروع</span>
                    <div class="flex justify-center items-center w-fit bg-gray-200 rounded-3xl px-4 py-1.5 gap-x-1">
                      <span id="tour-start">${i(e.dateStart)}</span>
                      <svg class="w-6 h-6 ">
                        <use href="#clender"></use>
                      </svg>
                    </div>
                  </div>
                  <div class="flex flex-col gap-y-1.5">
                    <span class="inline-block pr-6">تاریخ اتمام</span>
                    <div class="flex justify-center items-center w-fit bg-gray-200 rounded-3xl px-4 py-1.5 gap-x-1">
                      <span id="tour-end">${i(e.dateEnd)}</span>
                      <svg class="w-6 h-6 ">
                        <use href="#clender"></use>
                      </svg>
                    </div>
                  </div>
                </div>
                <div class="py-6">
                  <span class="text-violet-500 font-hiraBold text-xl">تعداد افراد</span>
                  <select id = "filterHowMany" onchange = "calculateOverallTotalPrice()"
                    class="bg-gray-200 rounded-2xl border-2 font-iranSemi  focus:ring-violet-500 focus:border-violet-500 block w-full p-3.5 dark:bg-gray-700">
                    <option selected value = "0" >۳ بزرگ سال, ۱ کودک</option>
                    <option value="2000000">۲ بزرگ سال, ۲ کودک</option>
                    <option value="3000000">۱ بزرگ سال, ۱ کودک</option>
                  </select>
                </div>
                <span class="text-violet-500 font-hiraBold text-xl">مزایا اضافه</span>
                <div class="gap-y-5 pb-6 child:mb-2">
                  <div class="flex justify-between ">
                    <div class="flex items-center">
                      <input onchange="calculateOverallTotalPrice()" id="moreBed" type="checkbox" value="1000000" data-price-checkbox
                        class="w-5 h-5 bg-slate-100 border border-slate-300 text-primary focus:ring-primary focus:border-primary">
                      <label for="moreBed" class="mr-2 opacity-70 text-lg ">تخت اضافی</label>
                    </div>
                    <span class="text-xl font-iranSemi">${i(1e6)} تومان</span>
                  </div>
                  <div class="flex justify-between ">
                    <div class="flex items-center">
                      <input onchange="calculateOverallTotalPrice()" id="moreFood" type="checkbox" value="500000" data-price-checkbox
                        class="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
                      <label for="moreFood" class="mr-2 opacity-70 text-lg">خوراکی بیشتر</label>
                    </div>
                    <span class="text-xl font-iranSemi">${i(5e5)} تومان</span>
                  </div>
                  <div class="flex justify-between">
                    <div class="flex items-center">
                      <input onchange="calculateOverallTotalPrice()" id="poolAndSouna" type="checkbox" value="750000" data-price-checkbox
                        class="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
                      <label for="poolAndSouna" class="mr-2 opacity-70 text-lg">استخر و آب گرم</label>
                    </div>
                    <span class="text-xl font-iranSemi">${i(75e4)} تومان</span>
                  </div>
                </div>
                <div class="flex justify-between py-6">
                  <span class="text-violet-500 font-iranBlack text-xl">قیمت نهایی</span>
                  <div>
                    <span id="total-price" class="text-xl font-iranBlack xl:text-xl"></span>
                    <span class="text-lg xl:text-xl font-hiraBold text-primary">تومان</span>
                  </div>
                </div>
                <span onclick="addOrReserveTour(${e.id} , true)" id="book-tour" class="cursor-pointer py-4 w-full inline-flex justify-center bg-primary font-hiraRegular rounded-[30px] text-white text-xl hover:opacity-85 transition-opacity shadow-lg shadow-primary/40">
                  رزرو کنید
                </span>
              </div>
            </div>
          </div>
        </div>
    `)}T(),A(tour)},T=async()=>{document.querySelectorAll(".line-details-schedule").forEach(t=>{t.addEventListener("click",()=>{const s=t.nextElementSibling,e=t.querySelector(".toggle-icon");s.classList.toggle("active"),e.classList.toggle("rotate")})})},S=async(t,s=!1)=>{const{data:{user:e},error:r}=await o.auth.getUser();if(r||!e){await n("برای رزرو کردن باید حساب کاربری داشته باشید","error","باشه");return}const a=e.id,{data:l,error:d}=await o.from("orders").select("id, isPaid, quantity").eq("user_id",a).eq("tour_id",t).single();if(d&&d.code!=="PGRST116"){console.error("خطا در جستجوی سفارش موجود:",d.message),await n("خطا در بررسی سفارشات!","error","باشه");return}if(l)if(l.isPaid){await n("این تور قبلا رزرو شده است!","error","باشه");return}else{if(s){const{error:p}=await o.from("orders").update({isPaid:!0}).eq("id",l.id);if(p){console.error("خطا در به‌روزرسانی وضعیت پرداخت:",p.message),await n("خطا در پرداخت سفارش موجود.","error","باشه");return}await n("سفارش موجود شما با موفقیت پرداخت شد!","success","باشه")}else await n("این تور قبلا به سبد خرید شما اضافه شده است!","error","باشه");return}else{const{error:p}=await o.from("orders").insert([{user_id:a,tour_id:t,quantity:1,isPaid:s}]).single();if(p){console.error("خطا در ایجاد سفارش جدید:",p.message),await n("خطا در ثبت سفارش جدید.","error","باشه");return}s?await n("تور با موفقیت رزرو و پرداخت شد!","success","باشه"):await n("تور با موفقیت به سبد خرید شما اضافه شد!","success","باشه")}},j=()=>{let t=w;const s=document.getElementById("filterHowMany");if(s){const a=Number(s.value);a===2e6?t+=a:a===3e6&&(t-=a)}document.querySelectorAll('input[type="checkbox"][data-price-checkbox]').forEach(a=>{a.checked&&(t+=Number(a.value))});const r=document.getElementById("total-price");r&&(r.textContent=i(t))},B=async()=>{const t=document.querySelectorAll(".tour-all-filter");t.forEach(s=>{s.addEventListener("click",e=>{e.preventDefault(),t.forEach(r=>{r.classList.remove("active-tour")}),e.target.classList.add("active-tour"),b=e.currentTarget.dataset.filter,c.textContent="",q()})})},q=async()=>{for(let e=0;e<4;e++)c.insertAdjacentHTML("beforeend",k);const{data:t,error:s}=await o.from("tours").select("*").eq("continent",b);c.textContent="",t.forEach(e=>{c.insertAdjacentHTML("beforeend",`
                  <div
                      class="col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-3xl border-gray-300 px-3 xl:px-4 py-2 xl:py-3">
                      <div>
                          <a href="tourDetails.html?id=${e.id}" class="">
                              <img class="rounded-3xl" src="${e.picture}" alt="${e.name}">
                          </a>
                          <div class="flex justify-between items-center my-2.5">
                              <h3 class="text-xl font-iranSemi">${e.name}</h3>
                              <div>
                                  <span class="flex items-center gap-x-1">
                                      <img class="w-6 h-6" src="/images/icon/icons8-star-48.png" alt="">
                                      <span class="text-xl text-[#404040] font-iranSemi">${v(e.score)}</span>
                                  </span>
                              </div>
                          </div>
                          <span class="text-[#404040] text-opacity-60 font-iranSemi">${u(e.howDay)} روز و ${u(e.howNight)} شب</span>
                          <div class="flex justify-between items-center my-2.5">
                               ${Number(e.offer)>0?`
                              <div class="flex flex-col justify-start">
                                  <div class="flex items-center">
                                      <span class="text-xl font-iranSemi text-black opacity-40 line-through">${i(e.price)}</span>
                                      <span class="text-black text-opacity-40 pr-1">هر فرد</span>
                                  </div>
                                  <div>
                                      <span class="text-xl font-iranSemi text-[#5264FF]">${i(e.price-e.price*Number(e.offer)/100)}</span>
                                      <span class="text-black text-opacity-40">هر فرد</span>
                                  </div>
                              </div>
                          `:`
                              <div>
                                  <span class="text-xl font-iranSemi">${i(e.price)}</span>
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
                      
                  </div>
              `)}),c.textContent||$()},F=async t=>{const s=document.getElementById("orders"),{data:e,error:r}=await o.auth.getSession(),a=e.session?.user.id;if(!a){await n("برای افزودن تور به سبد خرید، لطفاً ابتدا وارد حساب کاربری خود شوید.","error","باشه");return}const{data:l,error:d}=await o.from("orders").select("id, isPaid, quantity").eq("user_id",a).eq("tour_id",t).eq("isPaid",!1).single();if(l)n("این تور از قبل در صف انتظار میباشد","error","سفارش‌ها").isConfirmed&&(location.href="/order.html");else if((await n("تور مورد نظر با موفقیت به سبد خرید شما اضافه شد","success","باشه")).isConfirmed){const{data:g,error:f}=await o.from("tours").select("*").eq("id",t).single();if(f||!g){console.error("خطا در دریافت اطلاعات تور:",f?.message||"اطلاعات تور پیدا نشد."),await n("خطا در دریافت اطلاعات تور!","error","باشه");return}const{data:C,error:m}=await o.from("orders").insert([{user_id:a,tour_id:g.id,quantity:1,isPaid:!1}]).select("*").single();if(m){console.error("خطا در افزودن تور به سبد خرید:",m.message),await n("خطا در ثبت سفارش جدید در سبد خرید.","error","باشه");return}if(a){let x=Number(localStorage.getItem("count"))||0;x++,localStorage.setItem("count",x.toString()),s.textContent=i(x)}else localStorage.setItem("count",0)}},A=t=>{w=t.price-t.price*(Number(t.offer)||0)/100,j()};window.addOrReserveTour=S;window.calculateOverallTotalPrice=j;window.handleBasketClick=F;window.addEventListener("DOMContentLoaded",async t=>{const s=document.getElementById("orders");$(),L(),B();const e=document.getElementById("reserve-tour-button");e&&e.addEventListener("click",()=>{const r=h("id");r?S(r,!0):(console.error("شناسه تور برای رزرو پیدا نشد."),alert("خطا: شناسه تور برای رزرو پیدا نشد."))}),await E(),s.textContent=i(localStorage.getItem("count"))});const P=async()=>{const t=document.querySelectorAll(".sub-menu-wrapper"),s=document.querySelectorAll(".sub-menu-wrappers-foreign");let{data:e,error:r}=await o.from("tours").select("*");if(r){console.error("Error fetching tours for submenus:",r.message);return}e.forEach(a=>{a.country==="iran"?t.forEach(l=>{l.insertAdjacentHTML("beforeend",`
                         <li class="transition-colors ease-in">
                    <a href="tourDetails.html?id=${a.id}" class="flex items-center hover:text-[#4E30FF]">${a.name.slice(4)}
                        <svg class="w-6 h-6 pr-1 rotate-90">
                            <use href="#chevron-down"></use>
                        </svg>
                    </a>
                </li>
                    `)}):s.forEach(l=>{l.insertAdjacentHTML("beforeend",`
                    <li class="transition-colors ease-in">
                        <a href="tourDetails.html?id=${a.id}" class="flex items-center hover:text-[#4E30FF]">${a.name.slice(4)}
                            <svg class="w-6 h-6 pr-1 rotate-90">
                                <use href="#chevron-down"></use>
                            </svg>
                        </a>
                    </li>
                `)})})};window.addEventListener("DOMContentLoaded",()=>{P();const t=document.querySelector(".nav-menu"),s=document.querySelector(".nav-open-btn"),e=document.querySelector(".nav-close-btn");s&&e&&(s.addEventListener("click",()=>{t.classList.remove("-right-[485px]"),t.classList.add("right-0")}),e.addEventListener("click",()=>{t.classList.add("-right-[485px]"),t.classList.remove("right-0")})),document.querySelectorAll(".menu-open").forEach(r=>{r.addEventListener("click",()=>{const l=r.closest("li").querySelector(".submenu");if(l){l.classList.toggle("hidden");const d=r.querySelector("svg");d&&d.classList.toggle("rotate-180")}})})});
