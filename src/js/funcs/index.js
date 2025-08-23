import { data } from "autoprefixer";
import { supabase } from "../../../lib/supabaseClient.js";
import { toPersianDigits, convertScoreToPersian, formatGregorianToPersianShort, formatPriceInPersian, getUrlParams, showSwal } from "./public.js";
import { getAllOrders } from "../panelUser/funcs/orders.js";

const commentsWrapper = document.getElementById("comments-wrapper")
const showAllComments = document.getElementById("show-all-comments")
const mostSellWrapper = document.getElementById("most-sell-wrapper");



let countTour = localStorage.getItem("count")


let finalDstination = null
let finalTime = null
let finalPeople = null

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
let isMenuInitialized = false;
let allToursData = []; // ذخیره همه دیتا
let selectedDestination = null; // مقصد انتخاب شده

const filterMenu = () => {
  if (isMenuInitialized) return;

  const filterButtons = document.querySelectorAll('.filter-btn');
  const filterMenus = document.querySelectorAll('.filter-menu');

  filterButtons.forEach(button => {
    button.addEventListener("click", function (e) {
      if (e.target.closest(".menu-item")) return;

      const currentMenuId = this.getAttribute('data-target');
      const currentMenu = document.getElementById(currentMenuId);
      const currentIcon = this.querySelector('.chevrown-right');

      if (currentMenu.classList.contains('visible')) {
        toggleMenu(currentMenu, currentIcon);
      } else {
        closeAllMenus();
        toggleMenu(currentMenu, currentIcon);
      }
    });
  });

  function closeAllMenus() {
    filterMenus.forEach(menu => {
      if (menu.classList.contains("visible")) {
        const associatedButton = document.querySelector(`[data-target="${menu.id}"]`);
        const associatedIcon = associatedButton.querySelector('.chevrown-right');
        toggleMenu(menu, associatedIcon);
      }
    });
  }

  function toggleMenu(menu, icon) {
    menu.classList.toggle("opacity-0");
    menu.classList.toggle("opacity-100");
    menu.classList.toggle("invisible");
    menu.classList.toggle("visible");
    icon.classList.toggle("text-primary");
    icon.classList.toggle("rotate-90");
  }

  document.addEventListener("click", e => {
    if (!e.target.closest('.filter-btn') && !e.target.closest('.filter-menu')) {
      closeAllMenus();
    }
  });

  isMenuInitialized = true;
};

const updateTimeMenuByDestination = (destinationName) => {
  const filterMenus = document.querySelectorAll('.filter-menu');
  const timeMenu = filterMenus[1]; 

  if (!timeMenu || !allToursData.length) return;

  const filteredTours = allToursData.filter(tour =>
    tour.name.slice(4) === destinationName
  );

  timeMenu.innerHTML = '';

  if (filteredTours.length > 0) {
    const uniqueTimes = [...new Set(filteredTours.map(tour =>
      tour.howDay + tour.howNight
    ))];

    uniqueTimes.forEach(totalDays => {
      timeMenu.insertAdjacentHTML("beforeend", `
                <li class="child:hover:text-white hover:bg-primary rounded-2xl py-1.5 w-[90%] mx-auto transition-colors">
                    <span class="menu-item time-item">${formatPriceInPersian(totalDays)} شبانه روز</span>
                    <svg class="w-7 h-7 rotate-90">
                        <use href="#chevron-down"></use>
                    </svg>
                </li>
            `);
    });

    const timeButton = document.querySelector('[data-target="timeStay-menu"]');
    const timeButtonText = timeButton.querySelector('.filter-text');
    timeButtonText.textContent = 'مدت زمان را انتخاب کنید';
    timeButton.style.opacity = '1';
    timeButton.style.pointerEvents = 'auto';
  } else {
    const timeButton = document.querySelector('[data-target="timeStay-menu"]');
    const timeButtonText = timeButton.querySelector('.filter-text');
    timeButtonText.textContent = 'ابتدا مقصد را انتخاب کنید';
    timeButton.style.opacity = '0.5';
    timeButton.style.pointerEvents = 'none';
  }

  handleMenuItemSelection();
};

const handleMenuItemSelection = () => {
  const allMenuItems = document.querySelectorAll(".menu-item");

  allMenuItems.forEach(item => {
    const newItem = item.cloneNode(true);
    item.parentNode.replaceChild(newItem, item);
  });

  const newMenuItems = document.querySelectorAll(".menu-item");
  newMenuItems.forEach(item => {
    item.addEventListener("click", e => {
      e.preventDefault();
      const selectedValue = item.textContent.trim();

      const menu = item.closest('.filter-menu');
      const button = document.querySelector(`[data-target="${menu.id}"]`);
      const buttonTextSpan = button.querySelector('.filter-text');
      const icon = button.querySelector('.chevrown-right');

      buttonTextSpan.textContent = selectedValue;

      menu.classList.add("opacity-0");
      menu.classList.remove("opacity-100");
      menu.classList.add("invisible");
      menu.classList.remove("visible");
      icon.classList.remove("text-primary");
      icon.classList.remove("rotate-90");

      if (item.classList.contains('destination-item')) {
        selectedDestination = selectedValue;
        updateTimeMenuByDestination(selectedValue);

        const peopleButton = document.querySelector('[data-target="howPeople-menu"]');
        const peopleButtonText = peopleButton.querySelector('.filter-text');
        peopleButtonText.textContent = 'تعداد افراد رو انتخاب کنید';
      }
    });
  });
};

const handleSearch = () => {
  const searchButtons = document.querySelectorAll('.search-btnn');

  searchButtons.forEach(button => {
    button.addEventListener('click', (e) => {
      e.preventDefault();

      const selectedDestination = document.querySelector('[data-target="destination-menu"] .filter-text').textContent;
      const selectedTime = document.querySelector('[data-target="timeStay-menu"] .filter-text').textContent;

      if (selectedDestination === 'مقصد خود را انتخاب نمایید') {
        alert('لطفاً مقصد را انتخاب کنید');
        return;
      }

      let matchingTour;

      if (selectedTime !== 'مدت زمان را انتخاب کنید' &&
        selectedTime !== 'ابتدا مقصد را انتخاب کنید') {
        matchingTour = allToursData.find(tour => {
          const tourDestination = tour.name.slice(4);
          const tourDuration = tour.howDay + tour.howNight;
          return tourDestination === selectedDestination &&
            formatPriceInPersian(tourDuration) + ' شبانه روز' === selectedTime;
        });
      } else {
        matchingTour = allToursData.find(tour =>
          tour.name.slice(4) === selectedDestination
        );
      }

      if (matchingTour) {
        // انتقال به صفحه جزییات با ID تور
        window.location.href = `tourDetails.html?id=${matchingTour.id}`;
      } else {
        showSwal("تور مورد نظر یافت نشد", "error", "باشه")
      }
    });
  });
};

const getAllSubMenuFilter = async () => {
  const { data, error } = await supabase.from("tours").select("*");
  console.log(data);

  if (error) {
    console.error("خطا در دریافت دیتا:", error);
    return;
  }

  // ذخیره دیتا برای استفاده در فیلترها
  allToursData = data;

  const filterMenus = document.querySelectorAll('.filter-menu');

  // پر کردن منوی مقصد (منوی اول)
  if (filterMenus[0]) {
    filterMenus[0].innerHTML = '';

    // استخراج مقاصد یکتا
    const uniqueDestinations = [...new Set(data.map(item => item.name.slice(4)))];

    uniqueDestinations.forEach(destination => {
      filterMenus[0].insertAdjacentHTML("beforeend", `
                <li class="child:hover:text-white hover:bg-primary rounded-2xl py-1.5 w-[90%] mx-auto transition-colors">
                    <span class="menu-item destination-item">${destination}</span>
                    <svg class="w-7 h-7 rotate-90">
                        <use href="#chevron-down"></use>
                    </svg>
                </li>
            `);
    });
  }

  // منوی زمان رو ابتدا غیرفعال کن
  if (filterMenus[1]) {
    filterMenus[1].innerHTML = `
            <li class="py-2 text-center text-gray-500">
                ابتدا مقصد را انتخاب کنید
            </li>
        `;
  }

  // غیرفعال کردن منوی زمان تا مقصد انتخاب نشده
  const timeButton = document.querySelector('[data-target="timeStay-menu"]');
  const timeButtonText = timeButton.querySelector('.filter-text');
  timeButtonText.textContent = 'ابتدا مقصد را انتخاب کنید';
  timeButton.style.opacity = '0.5';
  timeButton.style.pointerEvents = 'none';

  handleMenuItemSelection();
  handleSearch(); // اضافه کردن event listener برای دکمه‌های جستجو
};

async function markOfferExpiredOnServer(tourId) {
  try {
    const { data, error } = await supabase
      .from('tours')
      .update({ offer: 0, discount_end_date: null })
      .eq('id', tourId)
      .select()
      .single();

    if (error) {
      console.error('markOfferExpiredOnServer error:', error);
      return { ok: false, error };
    }
    console.log('markOfferExpiredOnServer OK:', data);
    return { ok: true, data };
  } catch (e) {
    console.error('markOfferExpiredOnServer unexpected error:', e);
    return { ok: false, error: e };
  }
}

function startDiscountTimer(elementId, endDateISO, tourId) {
  const el = document.getElementById(elementId);
  if (!el) return;

  const endTs = new Date(endDateISO).getTime();
  let intervalId = null;

  const cleanupAndShowExpired = async () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }

    el.innerHTML = `<span class="text-red-600 font-iranBold text-base">تخفیف به پایان رسید!</span>`;

    const badge = document.querySelector(`.offer[data-tour-id="${tourId}"]`);
    if (badge) badge.remove();

    const card = document.querySelector(`[data-tour-id-card="${tourId}"]`);
    if (card) {
      const priceContainer = card.querySelector('.line-details-price') || card.querySelector('.price-block') || null;

      if (priceContainer) {
        const originalPrice = priceContainer.dataset?.originalPrice ?? null;
        let normalPriceHtml = '';
        if (originalPrice) {
          normalPriceHtml = `<div><span class="text-xl font-iranSemi">${formatPriceInPersian(Number(originalPrice))}</span><span class="text-black text-opacity-40">هر فرد</span></div>`;
        } else {
          const strikeEl = priceContainer.querySelector('span.line-through') || priceContainer.querySelector('span');
          if (strikeEl) {
            const strikeText = strikeEl.textContent || '';
            const numeric = strikeText.replace(/[^\d]/g, '');
            if (numeric) normalPriceHtml = `<div><span class="text-xl font-iranSemi">${formatPriceInPersian(Number(numeric))}</span><span class="text-black text-opacity-40">هر فرد</span></div>`;
          }
        }
        if (!normalPriceHtml) {
          normalPriceHtml = `<div><span class="text-xl font-iranSemi">قیمت نامشخص</span></div>`;
        }

        priceContainer.classList.remove('line-details-price');
        priceContainer.innerHTML = normalPriceHtml;
      }
    }

    const { ok, error } = await markOfferExpiredOnServer(tourId);
    if (!ok) {
      console.error('Failed to mark offer expired on server for tourId', tourId, error);
    } else {
      console.log('Offer marked expired on server for tour', tourId);
    }
  };

  const tick = () => {
    const now = Date.now();
    const distance = endTs - now;

    if (distance <= 0) {
      cleanupAndShowExpired();
      return;
    }

    const totalHours = Math.floor(distance / (1000 * 60 * 60)); // کل ساعت‌ها
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    const hh = toPersianDigits(totalHours.toString().padStart(2, '0'));
    const mm = toPersianDigits(minutes.toString().padStart(2, '0'));
    const ss = toPersianDigits(seconds.toString().padStart(2, '0'));

    el.innerHTML = `<span class="font-iranBold text-xl">${hh}:${mm}:${ss}</span>`;
  };

  tick();
  intervalId = setInterval(tick, 1000);
}

const getAndShowPupularTours = async () => {
  const pupularWrapper = document.getElementById("pupular-wrapper");
  if (!pupularWrapper) {
    console.error("Pupular wrapper element not found.");
    return;
  }

  pupularWrapper.innerHTML = '';
  for (let i = 0; i < 4; i++) pupularWrapper.insertAdjacentHTML("beforeend", skeletonHTML);

  const { data: popularToursData, error } = await supabase
    .from('tours')
    .select('id, name, picture, price, offer, timeOffer, howDay, howNight, score, booked_count, discount_end_date')
    .eq('isPupular', true);

  if (error) {
    console.error("Error fetching popular tours:", error);
    pupularWrapper.innerHTML = `<p class="text-red-500 text-center w-full">خطا در بارگذاری اطلاعات تورهای محبوب!</p>`;
    return;
  }

  pupularWrapper.innerHTML = '';

  if (!popularToursData || popularToursData.length === 0) {
    pupularWrapper.innerHTML = `<p class="text-center w-full">در حال حاضر هیچ توری به عنوان محبوب وجود ندارد.</p>`;
    return;
  }

  let tourToShow = popularToursData.slice(0, 4)

  for (const tour of tourToShow) {
    const hasOffer = Number(tour.offer) > 0;

    const originalPrice = tour.price ?? 0;
    const offerPercentage = Number(tour.offer) ?? 0;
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
              <span class="flex gap-x-1">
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
                <div id="timer-${tour.id}" class="text-[#ff8f50] font-iranBold text-xl leading-tight"></div>
                <div class="flex-grow h-0.5 bg-[#ff8f50] mx-4"></div>
              </div>`
        : ``
      }
      </div>
    `;

    pupularWrapper.insertAdjacentHTML("beforeend", cardHTML);

    if (hasOffer && tour.discount_end_date) {
      startDiscountTimer(`timer-${tour.id}`, tour.discount_end_date, tour.id);
    } else if (hasOffer && !tour.discount_end_date) {
      console.warn('Tour has offer but no discount_end_date for tour:', tour.id);
    }
  }
};


let statusFilter = null;

function renderTourCard(tour, opts = {}) {
  const tourId = tour.id;
  const originalPrice = Number(tour.price ?? 0);
  const offerPercentage = Number(tour.offer ?? 0);
  const hasOffer = offerPercentage > 0;
  const discountedPrice = Math.round(originalPrice - (originalPrice * offerPercentage / 100));
  const picture = tour.picture ?? '/images/default-tour.jpg';
  const score = tour.score ?? 0;
  const howDay = tour.howDay ?? 0;
  const howNight = tour.howNight ?? 0;
  const bookedCount = tour.booked_count ?? 0;
  const endDateISO = tour.discount_end_date ?? null;

  return {
    html: `
      <div data-tour-id-card="${tourId}" data-original-price="${originalPrice}"
           class="relative col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-3xl border-gray-300 px-3 xl:px-4 py-2 xl:py-3 hover:shadow-lg transition-shadow duration-300 group">
        <div>
          <a href="tourDetails.html?id=${tourId}">
            <img class="rounded-3xl object-cover group-hover:scale-105 transition-transform duration-500" src="${picture}" alt="${tour.name}">
          </a>

          <div class="flex justify-between items-center my-2.5">
            <h3 class="text-xl font-iranSemi">${tour.name}</h3>
            <div>
              <span class="flex gap-x-1">
                <img class="w-6 h-6" src="/images/icon/icons8-star.gif" alt="">
                <span class="text-xl text-[#404040] font-iranSemi">${convertScoreToPersian(score)}</span>
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between py-2.5">
            <span class="text-[#404040] text-opacity-60 font-iranSemi">${toPersianDigits(howDay)} روز و ${toPersianDigits(howNight)} شب</span>
            <div class="text-[#404040] flex justify-center items-start gap-x-0.5 text-opacity-60 font-iranSemi">
              <img class="w-5 h-5" src="/images/icon/icons8-user-30.png" alt="">
              <span class="people-registered text-lg">${formatPriceInPersian(bookedCount)}</span>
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

            <div onclick="handleBasketClick(${tourId})" class="w-12 xl:w-14 h-12 xl:h-14 bg-[#5264FF] hover:opacity-85 transition-opacity rounded-full flex justify-center items-center cursor-pointer">
              <svg class="w-8 h-8 text-white"><use href="#plus"></use></svg>
            </div>
          </div>
        </div>

        ${hasOffer
        ? `
              <div class="absolute top-[14px] right-5 offer" data-tour-id="${tourId}">
                <img class="relative md:[83px] w-16" src="/images/image/Vector.png" alt="">
                <div class="flex flex-col justify-center items-center text-white bottom-[7px] right-3 md:bottom-[7px] md:right-[11px] absolute">
                  <span class="font-iranBold text-lg md:text-xl">${toPersianDigits(offerPercentage)}%</span>
                  <span class="text-sm md:text-base">تخفیف</span>
                </div>
              </div>

              <div class="flex justify-center items-center py-4">
                <div class="flex-grow h-0.5 bg-[#ff8f50] mx-4"></div>
                <div id="mostSell-timer-${tourId}" class="text-[#ff8f50] font-iranBold text-xl leading-tight"></div>
                <div class="flex-grow h-0.5 bg-[#ff8f50] mx-4"></div>
              </div>`
        : ``
      }
      </div>
    `,
    hasOffer,
    endDateISO,
    tourId
  };
}

const getAndShowMostSellTours = async () => {
  const mostSellWrapper = document.getElementById("most-sell-wrapper");
  if (!mostSellWrapper) {
    console.error("Most-sell wrapper element not found (#most-sell-wrapper).");
    return;
  }

  // اسکلت لودینگ
  mostSellWrapper.innerHTML = '';
  for (let i = 0; i < 3; i++) mostSellWrapper.insertAdjacentHTML("beforeend", skeletonHTML);

  const { data: mostSellToursData, error } = await supabase
    .from('tours')
    .select('id, name, picture, price, offer, timeOffer, howDay, howNight, score, booked_count, discount_end_date')
    .eq('isMostSell', true);

  if (error) {
    console.error("Error fetching most-sell tours:", error);
    mostSellWrapper.innerHTML = `<p class="text-red-500 text-center w-full">خطا در بارگذاری اطلاعات تورهای پرفروش!</p>`;
    return;
  }

  mostSellWrapper.innerHTML = '';

  if (!Array.isArray(mostSellToursData) || mostSellToursData.length === 0) {
    mostSellWrapper.innerHTML = `<p class="text-center w-full">در حال حاضر هیچ تور پرفروشی وجود ندارد.</p>`;
    return;
  }

  for (const tour of mostSellToursData) {
    const { html, hasOffer, endDateISO, tourId } = renderTourCard(tour);
    mostSellWrapper.insertAdjacentHTML("beforeend", html);

    if (hasOffer && endDateISO) {
      try { startDiscountTimer(`mostSell-timer-${tourId}`, endDateISO, tourId); } catch (e) { console.warn(e); }
    }
  }
};

const mostSellTursFilter = async () => {
  const tourFilterBtns = document.querySelectorAll(".tour-filter");
  if (!tourFilterBtns || tourFilterBtns.length === 0) {
    console.warn('No .tour-filter buttons found.');
    return;
  }

  tourFilterBtns.forEach(btn => btn.removeEventListener?.('click', btn._mostSellHandler));

  tourFilterBtns.forEach(btn => {
    const handler = (e) => {
      e.preventDefault();
      tourFilterBtns.forEach(f => f.classList.remove("active-tour"));
      btn.classList.add("active-tour");
      statusFilter = btn.dataset.filter ?? null;
      const mostSellWrapper = document.getElementById("most-sell-wrapper");
      if (mostSellWrapper) mostSellWrapper.innerHTML = '';
      showFilteredMostSell();
    };
    btn._mostSellHandler = handler;
    btn.addEventListener("click", handler);
  });
};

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


const showFilteredMostSell = async () => {
  const mostSellWrapper = document.getElementById("most-sell-wrapper");
  if (!mostSellWrapper) {
    console.error("Most-sell wrapper element not found.");
    return;
  }

  mostSellWrapper.innerHTML = '';
  for (let i = 0; i < 3; i++) mostSellWrapper.insertAdjacentHTML("beforeend", skeletonHTML);

  if (!statusFilter) {
    await getAndShowMostSellTours();
    return;
  }

  const { data: filteredTour, error } = await supabase
    .from('tours')
    .select('id, name, picture, price, offer, timeOffer, howDay, howNight, score, booked_count, discount_end_date, continent')
    .eq('isMostSell', true)
    .eq('continent', statusFilter);

  if (statusFilter === "all") {
    await getAndShowMostSellTours();
    return;
  }

  if (error) {
    console.error('Error fetching filtered tours:', error);
    mostSellWrapper.innerHTML = `<p class="text-red-500 text-center w-full">خطا در بارگذاری نتایج فیلتر شده.</p>`;
    return;
  }

  mostSellWrapper.innerHTML = '';

  if (!Array.isArray(filteredTour) || filteredTour.length === 0) {
    mostSellWrapper.innerHTML = `<p class="text-center w-full">هیچ نتیجه‌ای مطابق فیلتر پیدا نشد.</p>`;
    return;
  }

  for (const tour of filteredTour) {
    const { html, hasOffer, endDateISO, tourId } = renderTourCard(tour);
    mostSellWrapper.insertAdjacentHTML("beforeend", html);
    if (hasOffer && endDateISO) {
      try { startDiscountTimer(`mostSell-timer-${tourId}`, endDateISO, tourId); } catch (e) { console.warn(e); }
    }
  }
};


showAllComments.addEventListener("click", () => {
  closeOrOpenComments()
})

const closeOrOpenComments = () => {
  if (showAllComments.textContent === "دیدن همه") {
    showAllComments.textContent = "بستن همه"
    getAllComments("close")
  } else {
    showAllComments.textContent = "دیدن همه"
    getAllComments("open")
  }

}

const renderCommentsSkeleton = () => {
  commentsWrapper.textContent = '';
  const skeletonCount = 3;

  for (let i = 0; i < skeletonCount; i++) {
    commentsWrapper.insertAdjacentHTML("beforeend", `
            <div class="border border-gray-300 rounded-[32px] px-6 py-4 animate-pulse space-y-4">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-gray-300"></div>
                    <div class="flex flex-col space-y-1">
                        <div class="w-24 h-3 bg-gray-300 rounded"></div>
                        <div class="w-16 h-2 bg-gray-200 rounded"></div>
                    </div>
                </div>
                <div class="w-full h-4 bg-gray-300 rounded"></div>
                <div class="w-5/6 h-4 bg-gray-200 rounded"></div>
                <div class="flex justify-between pt-3">
                    <div class="w-24 h-2 bg-gray-200 rounded"></div>
                    <div class="flex gap-2">
                        <div class="w-6 h-6 bg-gray-300 rounded-full"></div>
                        <div class="w-6 h-6 bg-gray-300 rounded-full"></div>
                    </div>
                </div>
            </div>
        `);
  }
};


const getAllComments = async (status) => {
  renderCommentsSkeleton();

  const { data: comments, error: err } = await supabase.from("comments").select("*");

  if (err) {
    console.error("خطا در دریافت کامنت‌ها:", err.message);
    return;
  }

  commentsWrapper.textContent = '';


  const { data: getAllComment, error } = await supabase.from("comments").select("*").eq("is_approved", true)

  if (getAllComment.length) {
    const visibleComments = status === "close" ? getAllComment : getAllComment.slice(0, 1);
    visibleComments.forEach(comment => {
      commentsWrapper.insertAdjacentHTML("afterbegin", `
            <div class="border border-gray-400 rounded-[32px] px-6 py-4 animate-fadeIn">
                <div class="flex items-center">
                    <img class="w-10 h-10 rounded-full" src="${comment.profile_avatar || comment.profile}" alt="">
                    <div class="flex flex-col pr-2.5">
                        <span class="text-[#5264FF]">${comment.name}</span>
                        <span dir="ltr" class="opacity-50">@${comment.userName}</span>
                    </div>
                </div>
                <p class="pt-2 leading-8">${comment.body}</p>
                <div class="flex justify-between items-center pt-3.5">
                    <span class="opacity-50">${formatGregorianToPersianShort(comment.created_at.slice(0, 10))}</span>
                    <div class="flex items-center gap-x-2.5">
                        <a href="#"><svg class="w-6 h-6 opacity-40"><use href="#unlike"></use></svg></a>
                        <a href="#"><svg class="w-6 h-6 opacity-40"><use href="#like"></use></svg></a>
                    </div>
                </div>
            </div>
        `);
    });
  } else {

  }


};


const submitUserComment = async () => {

  try {
    // دریافت اطلاعات کاربر
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
      console.error("Error getting user or user not logged in for comment submission:", userError?.message || "User not found.");
      await showSwal("برای ثبت نظر، لطفاً ابتدا وارد حساب کاربری خود شوید.", "error", "باشه");
      return;
    }
    const userId = user.id;

    // دریافت المان‌های فرم
    const commentUsernameInput = document.getElementById("comment-user-name");
    const commentTextInput = document.getElementById("comment-text");

    // بررسی وجود المان‌ها
    if (!commentUsernameInput || !commentTextInput) {
      console.error("Comment form elements not found");
      await showSwal("خطا در دریافت فرم نظرات!", "error", "باشه");
      return;
    }

    // دریافت اطلاعات پروفایل کاربر
    const { data: userInfo, error: err } = await supabase
      .from("profile")
      .select("*")
      .eq("id", user.id)
      .single();

    if (err || !userInfo) {
      console.error("Error getting user profile:", err?.message);
      await showSwal("خطا در دریافت اطلاعات کاربر!", "error", "باشه");
      return;
    }

    const name = userInfo.name;
    const username = commentUsernameInput.value.trim();
    const email = userInfo.email;
    const body = commentTextInput.value.trim();


    // اعتبارسنجی فیلدها
    if (!name || !username || !email || !body) {
      await showSwal("لطفاً تمام فیلدهای نام، نام کاربری، و نظر را پر کنید.", "warning", "باشه");
      return;
    }

    // ایجاد شیء نظر
    const commentToInsert = {
      user_id: userId,
      name: name,
      userName: username,
      email: email,
      body: body,
      is_approved: false,
      profile_avatar: 'https://thxzgloofewcbsmkfjsy.supabase.co/storage/v1/object/public/tour-picture//profile2.jpg',
    };

    // ارسال نظر به پایگاه داده
    const { data, error } = await supabase
      .from("comments")
      .insert([commentToInsert])
      .select('*')
      .single();

    if (error) {
      throw error;
    }


    // نمایش پیام موفقیت
    await showSwal("نظر شما با موفقیت ثبت شد و پس از تایید ادمین نمایش داده خواهد شد.", "success", "باشه");

    // پاک کردن فرم
    commentUsernameInput.value = '';
    commentTextInput.value = '';

  } catch (error) {
    console.error("Error submitting comment:", error.message);
    await showSwal("خطا در ثبت نظر: " + error.message, "error", "باشه");
  }
};

const scrollToCommentSection = () => {
  const hash = window.location.hash;
  if (hash === '#comment-section') {
    const targetElement = document.querySelector(hash);
    const fixedHeader = document.querySelector('header.fixed');

    if (targetElement && fixedHeader) {
      const headerHeight = fixedHeader.offsetHeight;
      window.scrollTo({
        top: targetElement.offsetTop - headerHeight - 20,
        behavior: 'smooth'
      });
    }
  }
};



export {
  filterMenu, getAndShowPupularTours, getAllComments, closeOrOpenComments, getAndShowMostSellTours, mostSellTursFilter, showFilteredMostSell, handleBasketClick, submitUserComment, scrollToCommentSection, getAllSubMenuFilter, startDiscountTimer
}