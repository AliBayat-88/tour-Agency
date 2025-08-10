import { getUrlParams, showSwal } from "./public.js";
import { supabase } from "../../../lib/supabaseClient.js";
import { formatPriceInPersian, toPersianDigits, convertScoreToPersian } from "./public.js";

let $ = document;
let statusFilter = null
let baseTourPrice = 0;
let countTour = localStorage.getItem("count")
const allToursWrapper = $.getElementById("all-tours-wrapper");

const skeletonHTML = `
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
`;

const showAllTours = async () => {
  allToursWrapper.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    allToursWrapper.insertAdjacentHTML("beforeend", skeletonHTML);
  }

  let { data: tours, error } = await supabase
    .from('tours')
    .select('*');


  if (error) {
    console.error("Error fetching tours:", error.message);
    return;
  }

  allToursWrapper.textContent = ''
  tours.forEach(tour => {
    allToursWrapper.insertAdjacentHTML("beforeend", `
            <div
                class="relative col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-3xl border-gray-300 px-3 xl:px-4 py-2 xl:py-3">
                <div>
                    <a href="tourDetails.html?id=${tour.id}" class="">
                        <img class="rounded-3xl" src="${tour.picture}" alt="${tour.name}">
                    </a>
                    <div class="flex justify-between items-center my-2.5">
                        <h3 class="text-xl font-iranSemi">${tour.name}</h3>
                        <div>
                            <span class="flex items-center gap-x-1">
                                <img class="w-6 h-6" src="src/images/icon/icons8-star-48.png" alt="">
                                <span class="text-xl text-[#404040] font-iranSemi">${convertScoreToPersian(tour.score)}</span>
                            </span>
                        </div>
                    </div>
                    <span class="text-[#404040] text-opacity-60 font-iranSemi">${toPersianDigits(tour.howDay)} روز و ${toPersianDigits(tour.howNight)} شب</span>
                    
                    <div class="flex justify-between items-center my-2.5">
                        ${Number(tour.offer) > 0 ? `
                            <div class="flex flex-col justify-start">
                                <div class="flex items-center">
                                    <span class="text-xl font-iranSemi text-black opacity-40 line-through">${formatPriceInPersian(tour.price)}</span>
                                    <span class="text-black text-opacity-40 pr-1">هر فرد</span>
                                </div>
                                <div>
                                    <span class="text-xl font-iranSemi text-[#5264FF]">${formatPriceInPersian(tour.price - (tour.price * Number(tour.offer) / 100))}</span>
                                    <span class="text-black text-opacity-40">هر فرد</span>
                                </div>
                            </div>
                        ` : `
                            <div>
                                <span class="text-xl font-iranSemi">${formatPriceInPersian(tour.price)}</span>
                                <span class="text-black text-opacity-40">هر فرد</span>
                            </div>
                        `}
                        
                        <div onclick = "handleBasketClick(${tour.id})"
                                class="w-12 xl:w-14 h-12 xl:h-14 bg-[#5264FF] hover:opacity-85 transition-opacity rounded-full flex justify-center items-center cursor-pointer">
                                <svg class="w-8 h-8 text-white">
                                    <use href="#plus"></use>
                                </svg>
                            </div>
                    </div>
                </div>

                ${Number(tour.offer) > 0 ? `  
                      <div class="absolute top-[14px] right-5">
                                <img class="relative md:[83px] w-16" src="src/images/image/Vector.png" alt="">
                                <div
                                    class="flex flex-col justify-center items-center text-white bottom-[7px] right-3 md:bottom-[7px] md:right-[11px] absolute">
                                    <span class="font-iranBold text-lg md:text-xl">${toPersianDigits(Number(tour.offer))}%</span>
                                    <span class="text-sm md:text-base">تخفیف</span>
                                </div>
                            </div>
                      `  : ''}
            </div>
        `);
  });
};

const showAndGetDetailsTour = async () => {
  const deatailsWrapper = document.getElementById("deatails-wrapper");
  const getUrl = new URLSearchParams(window.location.search).get("id");

  // چک کنید صفحه جزئیات هست یا نه
  if (!deatailsWrapper) {
    console.log('Details wrapper not found - not on details page');
    return;
  }

  if (!getUrl || getUrl === null) {
    console.log('No tour ID found in URL');
    return;
  }

  try {
    let { data: tour, error } = await supabase
      .from('tours')
      .select('*')
      .eq("id", getUrl)
      .single();

    if (error) {
      console.error("Error fetching tour details:", error.message);
      deatailsWrapper.innerHTML = `
        <div class="text-center text-red-500 p-8">
          <p>خطا در بارگذاری اطلاعات تور</p>
        </div>
      `;
      return;
    }

    if (!tour) {
      deatailsWrapper.innerHTML = `
        <div class="text-center p-8">
          <p>تور مورد نظر یافت نشد</p>
        </div>
      `;
      return;
    }

  deatailsWrapper.insertAdjacentHTML("beforeend", `
        <div class="flex justify-between mt-10">
          <div class="flex items-center child:text-base sm:child:text-xl tracking-tighter text-slate-600">
            <span id="where-region">تور${tour.country === "iran" ? "ایرانی" : "خارجی"}</span>
            <span>/</span>
            <span id="which-country" class="text-primary font-iranBold">${tour.name}</span>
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
            <img class="rounded-3xl w-full h-64 sm:h-[500px] lg:h-[750px]" src="${tour.picture}" alt="">
            <div
              class="absolute bottom-3 left-3 flex items-center bg-white rounded-3xl gap-x-2.5 py-1.5 sm:py-2 px-3 sm:px-5">
              <span id="which-country2" class="text-lg sm:text-2xl font-iranBold">${tour.name.slice(4)}</span>
              <img id="icon-country" class="w-12 sm:w-16" src="${tour.countryIcon}" alt="">
            </div>
          </div>

          <div class="grid grid-cols-12 mt-8 gap-x-3.5 gap-y-10">
            <div class="col-span-12 lg:col-span-8">
              <div class="flex justify-between items-center">
                <div class="flex items-center tracking-tighter child:text-2xl sm:child:text-4xl child:font-iranSemi">
                  <span id="how-day" class="">تور ${formatPriceInPersian(tour.howDay + tour.howNight)} روزه ${tour.name.slice(4)}</span>
                </div>
                <a href="#"
                  class="w-12 hover:opacity-70 transition-opacity inline-flex justify-center items-center rounded-full bg-gray-400  ">
                  <img class="w-8 my-1.5" src="src/images/icon/icons8-add-bookmark-96.png" alt="">
                </a>
              </div>
              <div class="flex tracking-tighter items-center mt-3 child:opacity-65">
                <span>تور ${tour.country === "iran" ? "داخلی" : "خارجی"}</span>
                <span id="which-continent">/تور ${tour.continent === "asia" ? "آسیا" : "اروپا"}</span>
              </div>
              <h2 id="critisize-tour"
                class="font-hiraBold text-center sm:text-right text-3xl mt-8 text-primary line-details-tour-interduce">
                نقد کامل ${tour.name}
                :</h2>
              <div class="">
                <div class="flex items-end justify-center sm:justify-normal gap-x-2">
                  <h1 class="font-iranSemi text-2xl">بررسی</h1>
                  <svg class="w-7 h-7 ">
                    <use href="#check"></use>
                  </svg>
                </div>

                <div class="bg-gray-300 p-3.5 rounded-3xl my-6  line-details-tour">
                  <p id="check-tour" class="text-lg text-justify">${tour.checkTour}</p>

                </div>
              </div>
              <div class="pt-4">
                <div class="flex items-end justify-center sm:justify-normal gap-x-2 mb-6">
                  <h1 class="font-iranSemi text-2xl">ویژگی ها</h1>
                  <img class="w-7" src="src/images/icon/icons8-property-24.png" alt="">
                </div>
                <div class="flex gap-x-7 gap-y-5 items-center flex-wrap line-details-tour">
                  <span class="flex items-center gap-x-1">
                    <img class="w-7" src="src/images/icon/icons8-ice-cream-50.png" alt="">
                    تنقلات رایگان
                  </span>
                  <span class="flex items-center gap-x-1">
                    <img class="w-7" src="src/images/icon/icons8-insurance-50.png" alt="">
                    بیمه
                  </span>
                  <span class="flex items-center gap-x-1">
                    <img class="w-7" src="src/images/icon/icons8-property-24.png" alt="">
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
                  <img src="src/images/icon/icons8-schedule-26.png" alt="">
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
                    <span id="offer-wrapper" class="text-white text-lg xl:text-2xl">${formatPriceInPersian(Number(tour.offer) === 0 ? "بدون تخفیف" : `${tour.offer}٪`)}</span>
                  </div>
                  <div class="flex items-center tracking-tighter gap-x-1">
                  ${Number(tour.offer) > 0 ? `
                    <span class="text-2xl xl:text-2xl font-iranBlack text-[#5264FF]">${formatPriceInPersian(tour.price - (tour.price * Number(tour.offer) / 100))}</span>
                    ` : `<span class="text-2xl font-iranBlack xl:text-2xl">${formatPriceInPersian(tour.price)}</span>`}

                    <span id="tour-price" class="text-xl xl:text-2xl"> تومان/ </span>
                    <span class="opacity-75">هرفرد</span>
                  </div>
                </div>
                <div class="mt-6 flex justify-between">
                  <div class="flex flex-col gap-y-1.5">
                    <span class="inline-block pr-6">تاریخ شروع</span>
                    <div class="flex justify-center items-center w-fit bg-gray-200 rounded-3xl px-4 py-1.5 gap-x-1">
                      <span id="tour-start">${formatPriceInPersian(tour.dateStart)}</span>
                      <svg class="w-6 h-6 ">
                        <use href="#clender"></use>
                      </svg>
                    </div>
                  </div>
                  <div class="flex flex-col gap-y-1.5">
                    <span class="inline-block pr-6">تاریخ اتمام</span>
                    <div class="flex justify-center items-center w-fit bg-gray-200 rounded-3xl px-4 py-1.5 gap-x-1">
                      <span id="tour-end">${formatPriceInPersian(tour.dateEnd)}</span>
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
                    <span class="text-xl font-iranSemi">${formatPriceInPersian(1000000)} تومان</span>
                  </div>
                  <div class="flex justify-between ">
                    <div class="flex items-center">
                      <input onchange="calculateOverallTotalPrice()" id="moreFood" type="checkbox" value="500000" data-price-checkbox
                        class="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
                      <label for="moreFood" class="mr-2 opacity-70 text-lg">خوراکی بیشتر</label>
                    </div>
                    <span class="text-xl font-iranSemi">${formatPriceInPersian(500000)} تومان</span>
                  </div>
                  <div class="flex justify-between">
                    <div class="flex items-center">
                      <input onchange="calculateOverallTotalPrice()" id="poolAndSouna" type="checkbox" value="750000" data-price-checkbox
                        class="w-5 h-5 text-blue-600 bg-gray-100 border-gray-300 rounded-sm focus:ring-blue-500 dark:focus:ring-blue-600 dark:ring-offset-gray-800 focus:ring-2 dark:bg-gray-700 dark:border-gray-600">
                      <label for="poolAndSouna" class="mr-2 opacity-70 text-lg">استخر و آب گرم</label>
                    </div>
                    <span class="text-xl font-iranSemi">${formatPriceInPersian(750000)} تومان</span>
                  </div>
                </div>
                <div class="flex justify-between py-6">
                  <span class="text-violet-500 font-iranBlack text-xl">قیمت نهایی</span>
                  <div>
                    <span id="total-price" class="text-xl font-iranBlack xl:text-xl"></span>
                    <span class="text-lg xl:text-xl font-hiraBold text-primary">تومان</span>
                  </div>
                </div>
                <span onclick="addOrReserveTour(${tour.id} , ${true})" id="book-tour" class="cursor-pointer py-4 w-full inline-flex justify-center bg-primary font-hiraRegular rounded-[30px] text-white text-xl hover:opacity-85 transition-opacity shadow-lg shadow-primary/40">
                  رزرو کنید
                </span>
              </div>
            </div>
          </div>
        </div>
    `);

    accordian()

  initializeTourDetails(tour);


  } catch (error) {
    console.error('Error in showAndGetDetailsTour:', error);
    if (deatailsWrapper) {
      deatailsWrapper.innerHTML = `
        <div class="text-center text-red-500 p-8">
          <p>خطا در بارگذاری صفحه</p>
        </div>
      `;
    }
};
}

const accordian = async () => {
  document.querySelectorAll(".line-details-schedule").forEach(header => {
    header.addEventListener("click", () => {
      const content = header.nextElementSibling
      
      const icon = header.querySelector(".toggle-icon")

      content.classList.toggle("active")
      icon.classList.toggle("rotate")
    })
  })
}

const addOrReserveTour = async (tourId, shouldBePaid = false) => {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError || !user) {
    await showSwal("برای رزرو کردن باید حساب کاربری داشته باشید", "error", "باشه");
    return;
  }
  const userId = user.id;

  const { data: existingOrder, error: findError } = await supabase
    .from('orders')
    .select('id, isPaid, quantity')
    .eq('user_id', userId)
    .eq('tour_id', tourId)
    .single();

  if (findError && findError.code !== 'PGRST116') {
    console.error("خطا در جستجوی سفارش موجود:", findError.message);
    await showSwal("خطا در بررسی سفارشات!", "error", "باشه");
    return;
  }

  if (existingOrder) {
    if (existingOrder.isPaid) {
      await showSwal("این تور قبلا رزرو شده است!", "error", "باشه");
      return;
    } else {
      if (shouldBePaid) {
        const { error: updateError } = await supabase
          .from('orders')
          .update({ isPaid: true })
          .eq('id', existingOrder.id);

        if (updateError) {
          console.error("خطا در به‌روزرسانی وضعیت پرداخت:", updateError.message);
          await showSwal("خطا در پرداخت سفارش موجود.", "error", "باشه");
          return;
        }
        await showSwal("سفارش موجود شما با موفقیت پرداخت شد!", "success", "باشه");
      } else {
        await showSwal("این تور قبلا به سبد خرید شما اضافه شده است!", "error", "باشه");
      }
      return; 
    }
  } else {
    const { error: insertError } = await supabase
      .from('orders')
      .insert([
        {
          user_id: userId,
          tour_id: tourId,
          quantity: 1,
          isPaid: shouldBePaid
        }
      ])
      .single();

    if (insertError) {
      console.error("خطا در ایجاد سفارش جدید:", insertError.message);
      await showSwal("خطا در ثبت سفارش جدید.", "error", "باشه");
      return;
    }

    if (shouldBePaid) {
      await showSwal("تور با موفقیت رزرو و پرداخت شد!", "success", "باشه");
    } else {
      await showSwal("تور با موفقیت به سبد خرید شما اضافه شد!", "success", "باشه");
    }
  }
};

const calculateOverallTotalPrice = () => {
  let currentCalculatedPrice = baseTourPrice;

  const adultChildFilter = document.getElementById('filterHowMany'); 
  if (adultChildFilter) {
    const selectedValue = Number(adultChildFilter.value);
    if (selectedValue === 2000000) { 
      currentCalculatedPrice += selectedValue;
    } else if (selectedValue === 3000000) {
      currentCalculatedPrice -= selectedValue
    }

  }

  const checkboxes = document.querySelectorAll('input[type="checkbox"][data-price-checkbox]');
  checkboxes.forEach(checkbox => {
    if (checkbox.checked) {
      currentCalculatedPrice += Number(checkbox.value);
    }
  });

  const totalPriceElement = document.getElementById('total-price');
  if (totalPriceElement) {
    totalPriceElement.textContent = formatPriceInPersian(currentCalculatedPrice);
  }
};


const allTursFilter = async () => {
  const tourFilterBtn = document.querySelectorAll(".tour-all-filter")


  tourFilterBtn.forEach(filter => {
    filter.addEventListener("click", e => {
      e.preventDefault()
      tourFilterBtn.forEach(filter => {
        filter.classList.remove("active-tour")
      })
      e.target.classList.add("active-tour")
      statusFilter = e.currentTarget.dataset.filter

      allToursWrapper.textContent = ''
      showFilteredAllTours()
    })
  })
}

const showFilteredAllTours = async () => {

  for (let i = 0; i < 4; i++) {
    allToursWrapper.insertAdjacentHTML("beforeend", skeletonHTML);
  }



  const { data: filteredAllTour, error: err } = await supabase.from("tours").select("*").eq("continent", statusFilter)
  allToursWrapper.textContent = ''
  filteredAllTour.forEach(tour => {

    allToursWrapper.insertAdjacentHTML("beforeend", `
                  <div
                      class="col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-3xl border-gray-300 px-3 xl:px-4 py-2 xl:py-3">
                      <div>
                          <a href="tourDetails.html?id=${tour.id}" class="">
                              <img class="rounded-3xl" src="${tour.picture}" alt="${tour.name}">
                          </a>
                          <div class="flex justify-between items-center my-2.5">
                              <h3 class="text-xl font-iranSemi">${tour.name}</h3>
                              <div>
                                  <span class="flex items-center gap-x-1">
                                      <img class="w-6 h-6" src="src/images/icon/icons8-star-48.png" alt="">
                                      <span class="text-xl text-[#404040] font-iranSemi">${convertScoreToPersian(tour.score)}</span>
                                  </span>
                              </div>
                          </div>
                          <span class="text-[#404040] text-opacity-60 font-iranSemi">${toPersianDigits(tour.howDay)} روز و ${toPersianDigits(tour.howNight)} شب</span>
                          <div class="flex justify-between items-center my-2.5">
                               ${Number(tour.offer) > 0 ? `
                              <div class="flex flex-col justify-start">
                                  <div class="flex items-center">
                                      <span class="text-xl font-iranSemi text-black opacity-40 line-through">${formatPriceInPersian(tour.price)}</span>
                                      <span class="text-black text-opacity-40 pr-1">هر فرد</span>
                                  </div>
                                  <div>
                                      <span class="text-xl font-iranSemi text-[#5264FF]">${formatPriceInPersian(tour.price - (tour.price * Number(tour.offer) / 100))}</span>
                                      <span class="text-black text-opacity-40">هر فرد</span>
                                  </div>
                              </div>
                          ` : `
                              <div>
                                  <span class="text-xl font-iranSemi">${formatPriceInPersian(tour.price)}</span>
                                  <span class="text-black text-opacity-40">هر فرد</span>
                              </div>
                          `}
                              <div onclick = "handleBasketClick(${tour.id})"
                                class="w-12 xl:w-14 h-12 xl:h-14 bg-[#5264FF] hover:opacity-85 transition-opacity rounded-full flex justify-center items-center cursor-pointer">
                                <svg class="w-8 h-8 text-white">
                                    <use href="#plus"></use>
                                </svg>
                            </div>
                          </div>
                      </div>
                      
                  </div>
              `);
  });

  if (!allToursWrapper.textContent) {
    showAllTours()
  }

}

const handleBasketClick = async (tourId) => {
  const basketelem = document.getElementById("orders");

  const {
    data: sessionData,
    error: sessionError
  } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;

  if (!userId) {
    await showSwal("برای افزودن تور به سبد خرید، لطفاً ابتدا وارد حساب کاربری خود شوید.", "error", "باشه");
    return;
  }

  const { data: existingOrder, error: findError } = await supabase
    .from('orders')
    .select('id, isPaid, quantity')
    .eq('user_id', userId)
    .eq('tour_id', tourId)
    .eq("isPaid", false)
    .single();

  if (!existingOrder) {
    const swalResult = await showSwal("تور مورد نظر با موفقیت به سبد خرید شما اضافه شد", "success", "باشه");
    if (swalResult.isConfirmed) {
      const {
        data: tourData,
        error: tourError
      } = await supabase
        .from("tours")
        .select("*")
        .eq("id", tourId)
        .single();

      if (tourError || !tourData) {
        console.error("خطا در دریافت اطلاعات تور:", tourError?.message || "اطلاعات تور پیدا نشد.");
        await showSwal("خطا در دریافت اطلاعات تور!", "error", "باشه");
        return;
      }

      const {
        data: newOrderItem,
        error: insertError
      } = await supabase
        .from('orders')
        .insert([{
          user_id: userId,
          tour_id: tourData.id,
          quantity: 1,
          isPaid: false
        }])
        .select('*').single();

      if (insertError) {
        console.error("خطا در افزودن تور به سبد خرید:", insertError.message);
        await showSwal("خطا در ثبت سفارش جدید در سبد خرید.", "error", "باشه");
        return;
      }

      if (userId) {
        let currentCount = Number(localStorage.getItem("count")) || 0;
        currentCount++;
        localStorage.setItem("count", currentCount.toString());
        basketelem.textContent = formatPriceInPersian(currentCount);
      } else {
        localStorage.setItem("count", 0);
      }
    }
  } else {
    let swalResult = showSwal("این تور از قبل در صف انتظار میباشد", "error", "سفارش‌ها",)
    if (swalResult.isConfirmed) {
      location.href = "/order.html"
    }

  }




}

const initializeTourDetails = (tour) => {
  baseTourPrice = tour.price - (tour.price * (Number(tour.offer) || 0) / 100);

  calculateOverallTotalPrice();
};


export {
  showAllTours, showAndGetDetailsTour, addOrReserveTour, calculateOverallTotalPrice, allTursFilter, handleBasketClick
}