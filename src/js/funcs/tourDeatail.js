import { supabase } from "../../../lib/supabaseClient.js";
import { toPersianDigits, convertScoreToPersian, formatGregorianToPersianShort, formatPriceInPersian, getUrlParams, showSwal } from "./public.js";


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
  const pupularWrapper = document.querySelector(".pupular-wrapper");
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

  const toursToShow = popularToursData.slice(0, 4);

  for (const tour of toursToShow) {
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

export {
  getAndShowPupularTours
}