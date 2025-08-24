import { showSwal } from "./public.js";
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

function clearExistingTimerForElement(el) {
  if (!el) return;
  const existing = el.dataset._timerId;
  if (existing) {
    try { clearInterval(Number(existing)); } catch (e) {}
    delete el.dataset._timerId;
  }
}

function updateUIToNoOffer_AllTours(tourId, originalPrice) {
  const card = document.querySelector(`[data-tour-id-card="${tourId}"]`);
  if (!card) return;

  const badge = card.querySelector(".offer-badge");
  if (badge) badge.remove();

  const timer = card.querySelector(".offer-timer");
  if (timer) timer.remove();

  const priceBlock = card.querySelector(".price-block");
  if (priceBlock) {
    priceBlock.classList.remove("line-details-price");
    priceBlock.innerHTML = `
      <div>
        <span class="text-xl font-iranSemi">${formatPriceInPersian(originalPrice)}</span>
        <span class="text-black text-opacity-40">هر فرد</span>
      </div>

      <div onclick="handleBasketClick(${tourId})"
        class="w-12 xl:w-14 h-12 xl:h-14 bg-[#5264FF] hover:opacity-85 transition-opacity rounded-full flex justify-center items-center cursor-pointer">
        <svg class="w-8 h-8 text-white"><use href="#plus"></use></svg>
      </div>
    `;
  }
}

function startDiscountTimer_AllTours(elementId, endDateISO, tour) {
  const el = document.getElementById(elementId);
  if (!el || !endDateISO) return;

  clearExistingTimerForElement(el);

  const endTs = new Date(endDateISO).getTime();
  if (Number.isNaN(endTs)) return;

  const tick = async () => {
    const now = Date.now();
    const distance = endTs - now;

    if (distance <= 0) {
      const id = el.dataset._timerId;
      if (id) { clearInterval(Number(id)); delete el.dataset._timerId; }

      el.innerHTML = `<span class="text-red-600 font-iranBold text-base">تخفیف به پایان رسید!</span>`;

      try {
        const { error: updErr } = await supabase
          .from("tours")
          .update({ offer: 0, discount_end_date: null })
          .eq("id", tour.id);

        if (updErr) console.warn("Failed to update tour offer on server:", updErr);
      } catch (e) {
        console.warn("Server update failed on offer end:", e);
      }

      updateUIToNoOffer_AllTours(tour.id, Number(tour.price ?? 0));
      return;
    }

    const totalHours = Math.floor(distance / (1000 * 60 * 60));
    const minutes    = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds    = Math.floor((distance % (1000 * 60)) / 1000);

    const hh = toPersianDigits(String(totalHours).padStart(2, "0"));
    const mm = toPersianDigits(String(minutes   ).padStart(2, "0"));
    const ss = toPersianDigits(String(seconds   ).padStart(2, "0"));

    el.innerHTML = `<span class="font-iranBold text-xl">${hh}:${mm}:${ss}</span>`;
  };

  tick();
  const intervalId = setInterval(tick, 1000);
  el.dataset._timerId = String(intervalId);
}

const showAllTours = async () => {
  const allToursWrapper = document.getElementById("all-tours-wrapper");
  if (!allToursWrapper) return;


  allToursWrapper.innerHTML = "";
  for (let i = 0; i < 8; i++) {
    allToursWrapper.insertAdjacentHTML("beforeend", skeletonHTML);
  }

  const { data: tours, error } = await supabase
    .from("tours")
    .select("id, name, picture, price, offer, timeOffer, howDay, howNight, score, booked_count, discount_end_date");

  if (error) {
    console.error("Error fetching tours:", error);
    allToursWrapper.innerHTML = `<p class="text-center text-red-500 w-full">خطا در بارگذاری تورها.</p>`;
    return;
  }

  allToursWrapper.innerHTML = "";
  if (!Array.isArray(tours) || tours.length === 0) {
    allToursWrapper.insertAdjacentHTML("beforeend", `<p class="text-center w-full">فعلاً توری وجود ندارد.</p>`);
    return;
  }

  for (const tour of tours) {
    const originalPrice   = Number(tour.price ?? 0);
    const offerPercentage = Number(tour.offer ?? 0);
    const hasOffer        = offerPercentage > 0;
    const discountedPrice = Math.round(originalPrice - (originalPrice * offerPercentage / 100));

    const cardHTML = `
      <div data-tour-id-card="${tour.id}" data-original-price="${originalPrice}"
           class="relative col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-3xl border-gray-300 px-3 xl:px-4 py-2 xl:py-3 hover:shadow-lg transition-shadow duration-300 group">
        <div>
          <a href="tourDetails.html?id=${tour.id}">
            <img class="rounded-3xl object-cover group-hover:scale-105 transition-transform duration-500" src="${tour.picture}" alt="${tour.name}">
          </a>

          <div class="flex justify-between items-center my-2.5">
            <h3 class="text-xl font-iranSemi">${tour.name}</h3>
            <div>
              <span class="flex  gap-x-1">
                <img class="w-6 h-6" src="/images/icon/icons8-star.gif" alt="">
                <span class="text-xl text-[#404040] font-iranSemi">${convertScoreToPersian(tour.score)}</span>
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between py-2.5">
            <span class="text-[#404040] text-opacity-60 font-iranSemi">${toPersianDigits(tour.howDay)} روز و ${toPersianDigits(tour.howNight)} شب</span>
            <div class="text-[#404040] flex justify-center items-start gap-x-0.5 text-opacity-60 font-iranSemi">
              <img class="w-5 h-5" src="/images/icon/icons8-user-30.png" alt="">
              <span class="people-registered text-lg">${formatPriceInPersian(tour.booked_count)}</span>
            </div>
          </div>

          <div class="flex justify-between items-center my-2.5 ${hasOffer ? "line-details-price" : ""} pb-1 price-block">
            ${
              hasOffer
                ? `
                  <div class="flex flex-col justify-start">
                    <div class="flex items-center">
                      <span class="text-xl font-iranSemi text-black opacity-40 line-through">${formatPriceInPersian(originalPrice)}</span>
                      <span class="text-black text-opacity-40 pr-1">هر فرد</span>
                    </div>
                    <div>
                      <span class="text-xl font-iranSemi text-[#5264FF]">
                        ${formatPriceInPersian(discountedPrice)}
                      </span>
                      <span class="text-black text-opacity-40">هر فرد</span>
                    </div>
                  </div>`
                : `
                  <div>
                    <span class="text-xl font-iranSemi">${formatPriceInPersian(originalPrice)}</span>
                    <span class="text-black text-opacity-40">هر فرد</span>
                  </div>
                `
            }

            <div onclick="handleBasketClick(${tour.id})"
              class="w-12 xl:w-14 h-12 xl:h-14 bg-[#5264FF] hover:opacity-85 transition-opacity rounded-full flex justify-center items-center cursor-pointer">
              <svg class="w-8 h-8 text-white"><use href="#plus"></use></svg>
            </div>
          </div>
        </div>

        ${
          hasOffer
            ? `
              <div class="absolute top-[14px] right-5 offer-badge">
                <img class="relative md:[83px] w-16" src="/images/image/Vector.png" alt="">
                <div class="flex flex-col justify-center items-center text-white bottom-[7px] right-3 md:bottom-[7px] md:right-[11px] absolute">
                  <span class="font-iranBold text-lg md:text-xl">${toPersianDigits(offerPercentage)}%</span>
                  <span class="text-sm md:text-base">تخفیف</span>
                </div>
              </div>

              <div class="flex justify-center items-center py-4">
                <div class="flex-grow h-[1px] bg-[#ff8f50] mx-4"></div>
                <div id="all-timer-${tour.id}" class="offer-timer text-[#ff8f50] font-iranBold text-xl leading-tight"></div>
                <div class="flex-grow h-[1px] bg-[#ff8f50] mx-4"></div>
              </div>
            `
            : ``
        }
      </div>
    `;

    allToursWrapper.insertAdjacentHTML("beforeend", cardHTML);

    // تعیین endDateISO: اول از discount_end_date استفاده کن، در غیر این صورت اگر timeOffer داری از حالا + hours بساز
    let endDateISO = null;
    if (tour.discount_end_date) {
      endDateISO = tour.discount_end_date;
    } else if (tour.timeOffer && Number(tour.timeOffer) > 0) {
      endDateISO = new Date(Date.now() + Number(tour.timeOffer) * 3600 * 1000).toISOString();
    }

    if (hasOffer && endDateISO) {
      startDiscountTimer_AllTours(`all-timer-${tour.id}`, endDateISO, tour);
    }
  }
};

const showFilteredAllTours = async () => {
  const allToursWrapper = document.getElementById("all-tours-wrapper");
  if (!allToursWrapper) {
    console.error("allToursWrapper not found (#allTours-wrapper).");
    return;
  }

  if (statusFilter === "all") {
      await showAllTours();
      return;
    }

  allToursWrapper.innerHTML = "";
  for (let i = 0; i < 4; i++) {
    allToursWrapper.insertAdjacentHTML("beforeend", skeletonHTML);
  }

  const { data: filteredAllTour, error: err } = await supabase
    .from("tours")
    .select("id, name, picture, price, offer, timeOffer, howDay, howNight, score, booked_count, discount_end_date")
    .eq("continent", statusFilter);

  if (err) {
    console.error("Error fetching filtered tours:", err);
    allToursWrapper.innerHTML = `<p class="text-center text-red-500 w-full">خطا در بارگذاری نتایج فیلتر شده.</p>`;
    return;
  }

  allToursWrapper.innerHTML = "";

  if (!Array.isArray(filteredAllTour) || filteredAllTour.length === 0) {
    allToursWrapper.insertAdjacentHTML("beforeend", `<p class="text-center w-full">هیچ نتیجه‌ای مطابق فیلتر پیدا نشد.</p>`);
    return;
  }

   

  for (const tour of filteredAllTour) {
    const originalPrice   = Number(tour.price ?? 0);
    const offerPercentage = Number(tour.offer ?? 0);
    const hasOffer        = offerPercentage > 0;
    const discountedPrice = Math.round(originalPrice - (originalPrice * offerPercentage / 100));

    const cardHTML = `
      <div data-tour-id-card="${tour.id}" data-original-price="${originalPrice}" class="relative col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-3xl border-gray-300 px-3 xl:px-4 py-2 xl:py-3 hover:shadow-lg transition-shadow duration-300 group">
        <div>
          <a href="tourDetails.html?id=${tour.id}">
            <img class="rounded-3xl object-cover group-hover:scale-105 transition-transform duration-500" src="${tour.picture}" alt="${tour.name}">
          </a>

          <div class="flex justify-between items-center my-2.5">
            <h3 class="text-xl font-iranSemi">${tour.name}</h3>
            <div>
              <span class="flex  gap-x-1">
                <img class="w-6 h-6" src="/images/icon/icons8-star.gif" alt="">
                <span class="text-xl text-[#404040] font-iranSemi">${convertScoreToPersian(tour.score)}</span>
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between py-2.5">
            <span class="text-[#404040] text-opacity-60 font-iranSemi">${toPersianDigits(tour.howDay)} روز و ${toPersianDigits(tour.howNight)} شب</span>
            <div class="text-[#404040] flex justify-center items-start gap-x-0.5 text-opacity-60 font-iranSemi">
              <img class="w-5 h-5" src="/images/icon/icons8-user-30.png" alt="">
              <span class="people-registered text-lg">${formatPriceInPersian(tour.booked_count)}</span>
            </div>
          </div>

          <div class="flex justify-between items-center my-2.5 ${hasOffer ? `line-details-price` : ``} pb-1 price-block">
            ${hasOffer
        ? `
                  <div class="flex flex-col justify-start">
                    <div class="flex items-center">
                      <span class="text-xl font-iranSemi text-black opacity-40 line-through">${formatPriceInPersian(originalPrice)}</span>
                      <span class="text-black text-opacity-40 pr-1">هر فرد</span>
                    </div>
                    <div>
                      <span class="text-xl font-iranSemi text-[#5264FF]">
                        ${formatPriceInPersian(discountedPrice)}
                      </span>
                      <span class="text-black text-opacity-40">هر فرد</span>
                    </div>
                  </div>`
        : `<div><span class="text-xl font-iranSemi">${formatPriceInPersian(originalPrice)}</span><span class="text-black text-opacity-40">هر فرد</span></div>`
      }

            <div onclick="handleBasketClick(${tour.id})" class="w-12 xl:w-14 h-12 xl:h-14 bg-[#5264FF] hover:opacity-85 transition-opacity rounded-full flex justify-center items-center cursor-pointer">
              <svg class="w-8 h-8 text-white"><use href="#plus"></use></svg>
            </div>
          </div>
        </div>

        ${hasOffer
        ? `
              <div class="absolute top-[14px] right-5 offer" data-tour-id="${tour.id}">
                <img class="relative md:[83px] w-16" src="/images/image/Vector.png" alt="">
                <div class="flex flex-col justify-center items-center text-white bottom-[7px] right-3 md:bottom-[7px] md:right-[11px] absolute">
                  <span class="font-iranBold text-lg md:text-xl">${toPersianDigits(offerPercentage)}%</span>
                  <span class="text-sm md:text-base">تخفیف</span>
                </div>
              </div>

              <div class="flex justify-center items-center py-4">
                <div class="flex-grow h-0.5 bg-[#ff8f50] mx-4"></div>
                <div id="filter-timer-${tour.id}" class="text-[#ff8f50] font-iranBold text-xl leading-tight"></div>
                <div class="flex-grow h-0.5 bg-[#ff8f50] mx-4"></div>
              </div>`
        : ``
      }
      </div>
    `;

    allToursWrapper.insertAdjacentHTML("beforeend", cardHTML);

    let endDateISO = null;
    if (tour.discount_end_date) {
      endDateISO = tour.discount_end_date;
    } else if (tour.timeOffer && Number(tour.timeOffer) > 0) {
      endDateISO = new Date(Date.now() + Number(tour.timeOffer) * 3600 * 1000).toISOString();
    }

    if (hasOffer && endDateISO) {
      // در filtered از id متفاوت برای timer استفاده کردیم
      const timerId = `filter-timer-${tour.id}`;
      startDiscountTimer_AllTours(timerId, endDateISO, tour);
    }
  }
};



const showAndGetDetailsTour = async () => {
  const deatailsWrapper = document.getElementById("deatails-wrapper");
  const getUrl = new URLSearchParams(window.location.search).get("id");

  // چک کنید صفحه جزئیات هست یا نه
  if (!deatailsWrapper) {
    return;
  }

  if (!getUrl || getUrl === null) {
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
                  <img class="w-8 my-1.5" src="/images/icon/icons8-add-bookmark-96.png" alt="">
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
                <div id = "schedule-wrapper">
                  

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

    const tourDescriptions = [
      "در روز اول، پس از رسیدن به مقصد، در هتل مستقر می‌شوید و بعد از استراحت کوتاه، برای یک گشت شهری هیجان‌انگیز آماده می‌شوید.",
      "روز دوم به گشت و گذار در جاذبه‌های تاریخی و فرهنگی اختصاص دارد. شما از موزه‌ها و بناهای معروف دیدن خواهید کرد.",
      "روز سوم روز خرید و آشنایی با بازارهای محلی است. فرصت دارید سوغاتی‌های مخصوص مقصد را تهیه کنید.",
      "در روز چهارم، یک سفر یک روزه به خارج از شهر ترتیب داده شده تا از طبیعت بکر و مناطق دیدنی اطراف لذت ببرید.",
      "روز پنجم روز ورزش و تفریحات آبی است. می‌توانید از امکانات ساحلی و تفریحات هیجان‌انگیز استفاده کنید.",
      "در روز ششم، برنامه آزاد دارید. می‌توانید به اختیار خود در شهر بگردید یا در هتل استراحت کنید.",
      "روز هفتم، وقت خداحافظی است. پس از صرف صبحانه، آماده می‌شوید تا به فرودگاه بروید.",
      "روز هشتم، پس از رسیدن به خانه، سفر شما به پایان می‌رسد.",
      "روز نهم به بازدید از مناطق گردشگری پنهان و کمتر شناخته‌شده اختصاص دارد که تجربه‌ای منحصر به فرد را برای شما رقم می‌زند.",
      "در روز دهم، آخرین خرید‌های خود را انجام داده و برای بازگشت به خانه آماده می‌شوید."
    ];

    const scheduleWrapper = document.getElementById("schedule-wrapper");

    if (scheduleWrapper) {
      const totalDays = Number(tour.howDay) + Number(tour.howNight);
      for (let i = 1; i <= totalDays; i++) {
        const descriptionIndex = (i - 1) % tourDescriptions.length;
        const description = tourDescriptions[descriptionIndex];

        scheduleWrapper.insertAdjacentHTML("beforeend", `
      <div class="flex justify-between items-center line-details-schedule my-4 cursor-pointer rounded-2xl bg-slate-100 px-4 py-3 hover:bg-slate-200 transition-colors duration-300">
        <span class="text-lg">روز ${formatPriceInPersian(i)}</span>
        <svg class="w-7 h-7 text-primary transition-transform duration-300 toggle-icon">
          <use href="#chevron-down"></use>
        </svg>
      </div>
      <div class="toggle-content overflow-hidden max-h-0 transition-all duration-500 ease-in-out">
        <p class="text-zinc-700 py-2">
          ${description}
        </p>
      </div>
    `);
      }
    }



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

const calculateOverallTotalPrice = () => {
  let currentCalculatedPrice = baseTourPrice || 0;

  const adultChildFilter = document.getElementById('filterHowMany');
  if (adultChildFilter) {
    const selectedValue = Number(adultChildFilter.value);
    if (selectedValue === 2000000) {
      currentCalculatedPrice += selectedValue;
    } else if (selectedValue === 3000000) {
      currentCalculatedPrice -= selectedValue;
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

  return currentCalculatedPrice;
};

function faToEnDigits(str = "") {
  return str.replace(/[۰-۹]/g, d => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
}

function readTotalPriceFromUI() {
  const el = document.getElementById("total-price");
  if (!el) return null;

  const raw = (el.textContent || el.innerText || "").trim();
  const latin = faToEnDigits(raw);
  const digitsOnly = latin.replace(/[^\d]/g, ""); // حذف ویرگول/واحد
  const n = parseInt(digitsOnly, 10);
  return Number.isFinite(n) ? n : null;
}

const addOrReserveTour = async (tourId, shouldBePaid = false) => {
  try {
    const totalPrice = typeof readTotalPriceFromUI === 'function' ? readTotalPriceFromUI() : null;
    if (totalPrice == null) {
      await showSwal("قیمت نهایی پیدا نشد. لطفاً دوباره تلاش کنید.", "error", "باشه");
      return;
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      await showSwal("برای رزرو باید وارد حساب شوید.", "error", "باشه");
      return;
    }
    const userId = user.id;
    console.debug("[addOrReserveTour] start", { userId, tourId, shouldBePaid, totalPrice });

    const { data: existingOrder, error: findError } = await supabase
      .from('orders')
      .select('id,isPaid,quantity,created_at,user_id')
      .eq('user_id', userId)
      .eq('tour_id', tourId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (findError && findError.code !== 'PGRST116') {
      console.error("[addOrReserveTour] findError:", findError);
      await showSwal("خطا در بررسی سفارشات!", "error", "باشه");
      return;
    }
    console.debug("[addOrReserveTour] existingOrder:", existingOrder);

    if (existingOrder) {
      if (existingOrder.isPaid) {
        await showSwal("این تور قبلاً رزرو و پرداخت شده است!", "error", "باشه");
        return;
      }

      if (shouldBePaid) {
        const { data: updatedData, error: upErr } = await supabase
          .from('orders')
          .update({ isPaid: true, total_price: totalPrice })
          .eq('id', existingOrder.id)
          .select();

        console.debug("[addOrReserveTour] update response:", { updatedData, upErr });

        if (upErr) {
          console.error("[addOrReserveTour] update-pay error (supabase):", upErr);
          await showSwal("خطا در پرداخت سفارش موجود.", "error", "باشه");
          return;
        }

        const affected = Array.isArray(updatedData) ? updatedData.length : (updatedData ? 1 : 0);
        if (!affected) {
          console.warn("[addOrReserveTour] update affected 0 rows. Trying to re-fetch order to confirm...");

          const { data: reFetched, error: reErr } = await supabase
            .from('orders')
            .select('id,isPaid,total_price')
            .eq('id', existingOrder.id)
            .maybeSingle();

          console.debug("[addOrReserveTour] reFetched:", { reFetched, reErr });

          if (reErr) {
            console.error("[addOrReserveTour] re-fetch error:", reErr);
            await showSwal("پرداخت انجام نشد (خطای سرور).", "error", "باشه");
            return;
          }

          if (!reFetched || !reFetched.isPaid) {
            console.warn("[addOrReserveTour] update did not apply. existingOrder:", existingOrder, "reFetched:", reFetched);
            await showSwal("آپدیت روی سرور انجام نشد (مجوز یا خطا). لطفاً لاگ کنسول را بررسی کنید.", "error", "باشه");
            return;
          }
        }

        const incOk = await incrementBookedCount(tourId);
        if (!incOk) console.warn("[addOrReserveTour] incrementBookedCount failed for", tourId);

        if (typeof getAllOrders === 'function') await getAllOrders();

        await showSwal("سفارش شما با موفقیت پرداخت شد!", "success", "باشه");
      } else {
        const { data: updatedData, error: upErr } = await supabase
          .from('orders')
          .update({ total_price: totalPrice })
          .eq('id', existingOrder.id)
          .select();

        console.debug("[addOrReserveTour] update-cart response:", { updatedData, upErr });

        if (upErr) {
          console.error("[addOrReserveTour] update-cart error:", upErr);
          await showSwal("خطا در به‌روزرسانی قیمت سبد.", "error", "باشه");
          return;
        }

        const affected = Array.isArray(updatedData) ? updatedData.length : (updatedData ? 1 : 0);
        if (!affected) {
          console.warn("[addOrReserveTour] update-cart affected 0 rows.");
          await showSwal("به‌روزرسانی سبد روی سرور انجام نشد.", "error", "باشه");
          return;
        }

        if (typeof getAllOrders === 'function') await getAllOrders();
        await showSwal("قیمت سبد با انتخاب‌های جدید به‌روزرسانی شد.", "success", "باشه");
      }
      return;
    }
    const { data: newOrder, error: insertError } = await supabase
      .from('orders')
      .insert([{
        user_id: userId,
        tour_id: tourId,
        quantity: 1,
        isPaid: shouldBePaid,
        total_price: totalPrice
      }])
      .select();

    console.debug("[addOrReserveTour] insert result:", { newOrder, insertError });

    if (insertError) {
      console.error("[addOrReserveTour] insertError:", insertError);
      console.warn("[addOrReserveTour] trying fallback insert without total_price...");
      const { data: retryOrder, error: retryErr } = await supabase
        .from('orders')
        .insert([{
          user_id: userId,
          tour_id: tourId,
          quantity: 1,
          isPaid: shouldBePaid
        }])
        .select();

      console.debug("[addOrReserveTour] fallback insert result:", { retryOrder, retryErr });

      if (retryErr || !retryOrder || (Array.isArray(retryOrder) && retryOrder.length === 0)) {
        console.error("[addOrReserveTour] fallback insert failed:", retryErr);
        await showSwal("خطا در ثبت سفارش جدید.", "error", "باشه");
        return;
      }

      if (shouldBePaid) {
        await incrementBookedCount(tourId);
        if (typeof getAllOrders === 'function') await getAllOrders();
        await showSwal("تور با موفقیت رزرو و پرداخت شد!", "success", "باشه");
      } else {
        if (typeof getAllOrders === 'function') await getAllOrders();
        await showSwal("تور به سبد خرید شما اضافه شد!", "success", "باشه");
      }
      return;
    }

    const affectedInsert = Array.isArray(newOrder) ? newOrder.length : (newOrder ? 1 : 0);
    if (!affectedInsert) {
      console.warn("[addOrReserveTour] insert returned no rows despite no error. Re-fetching...");
      const { data: maybeOrder, error: maybeErr } = await supabase
        .from('orders')
        .select('id,isPaid,total_price')
        .eq('user_id', userId)
        .eq('tour_id', tourId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      console.debug("[addOrReserveTour] maybeOrder after insert:", { maybeOrder, maybeErr });

      if (maybeErr) {
        console.error("[addOrReserveTour] re-fetch after insert error:", maybeErr);
        await showSwal("خطا در ثبت سفارش جدید.", "error", "باشه");
        return;
      }

      if (!maybeOrder) {
        await showSwal("خطا در ثبت سفارش جدید (ردیف ایجاد نشد).", "error", "باشه");
        return;
      }

      if (shouldBePaid) {
        await incrementBookedCount(tourId);
        if (typeof getAllOrders === 'function') await getAllOrders();
        await showSwal("تور با موفقیت رزرو و پرداخت شد!", "success", "باشه");
      } else {
        if (typeof getAllOrders === 'function') await getAllOrders();
        await showSwal("تور به سبد خرید شما اضافه شد!", "success", "باشه");
      }
      return;
    }

    if (shouldBePaid) {
      await incrementBookedCount(tourId);
      if (typeof getAllOrders === 'function') await getAllOrders();
      await showSwal("تور با موفقیت رزرو و پرداخت شد!", "success", "باشه");
    } else {
      if (typeof getAllOrders === 'function') await getAllOrders();
      await showSwal("تور به سبد خرید شما اضافه شد!", "success", "باشه");
    }
  } catch (e) {
    console.error("[addOrReserveTour] unexpected:", e);
    await showSwal("خطای ناشناخته. دوباره تلاش کنید.", "error", "باشه");
  }
};


async function incrementBookedCount(tourId) {
  // 1) گرفتن مقدار فعلی
  const { data: tour, error: selErr } = await supabase
    .from('tours')
    .select('booked_count')
    .eq('id', tourId)
    .single();

  if (selErr) {
    console.error('select booked_count error =>', selErr);
    return false;
  }

  const current = tour?.booked_count ?? 0;

  // 2) آپدیت +1 با فیلتر id
  const { error: updErr } = await supabase
    .from('tours')
    .update({ booked_count: current + 1 })
    .eq('id', tourId);

  if (updErr) {
    console.error('update booked_count error =>', updErr);
    return false;
  }

  return true;
}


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