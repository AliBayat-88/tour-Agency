import { supabase } from "../../../lib/supabaseClient.js";
import { toPersianDigits, convertScoreToPersian, formatGregorianToPersianShort, formatPriceInPersian, getUrlParams, showSwal } from "./public.js";

let countTour = localStorage.getItem("count")

function updateUIToNoOffer_Search(tourId, originalPrice) {
  const cards = document.querySelectorAll(`[data-tour-id-card="${tourId}"]`);
  
  cards.forEach(card => {
    const badge = card.querySelector(".offer-badge, .offer");
    if (badge) badge.remove();

    // همه تایمرها رو پیدا کن و حذف کن
    const timers = card.querySelectorAll("[id*='timer-']");
    timers.forEach(timer => {
      const timerContainer = timer.parentElement;
      if (timerContainer) timerContainer.remove();
    });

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
  });
}

function startDiscountTimer_Search(elementId, endDateISO, tour) {
  const el = document.getElementById(elementId);
  if (!el) return;

  const endTs = new Date(endDateISO).getTime();
  let intervalId = null;

  const tick = async () => {
    const now = Date.now();
    const distance = endTs - now;

    if (distance <= 0) {
      clearInterval(intervalId);
      el.textContent = "تخفیف به پایان رسید!";

      try {
        await supabase.from("tours")
          .update({ offer: 0, discount_end_date: null })
          .eq("id", tour.id);
      } catch (e) {
        console.warn("Server update failed on offer end (search):", e);
      }

      updateUIToNoOffer_Search(tour.id, Number(tour.price ?? 0));
      return;
    }

    const hh = toPersianDigits(String(Math.floor(distance / (1000 * 60 * 60))).padStart(2, "0"));
    const mm = toPersianDigits(String(Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))).padStart(2, "0"));
    const ss = toPersianDigits(String(Math.floor((distance % (1000 * 60)) / 1000)).padStart(2, "0"));

    el.innerHTML = `<span class="font-iranBold text-xl">${hh}:${mm}:${ss}</span>`;
  };

  tick();
  intervalId = setInterval(tick, 1000);
}

const searchGlobalTours = async () => {
  const searchResultWrapper = document.getElementById("search-result");
  const searchTitle = document.getElementById("search-title");

  if (!searchResultWrapper || !searchTitle) {
    console.warn("Search result wrapper or title not found.");
    return;
  }

  const searchResult = new URLSearchParams(window.location.search).get("resultSearch");

  if (!searchResult || searchResult.trim() === '') {
    searchTitle.textContent = "نتیجه جستجو:";
    searchResultWrapper.className = "flex justify-center";
    searchResultWrapper.innerHTML = `<div class="...">لطفاً یک کلمه برای جستجو وارد کنید.</div>`;
    return;
  }

  try {
    const { data, error } = await supabase
      .from("tours")
      .select("*")
      .ilike("name", `%${searchResult}%`);

    if (error) throw error;

    searchTitle.textContent = `نتیجه جستجوی "${searchResult}" :`;
    searchResultWrapper.innerHTML = '';

    if (!data || data.length === 0) {
      searchResultWrapper.className = "flex justify-center";
      searchResultWrapper.innerHTML = `<div class="flex items-center w-max p-4 mb-4 text-sm text-red-800 border border-red-300 rounded-lg bg-red-50>
                <svg class="shrink-0 inline w-8 h-8 me-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM9.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 15H8a1 1 0 0 1 0-2h1v-3H8a1 1 0 0 1 0-2h2a1 1 0 0 1 1 1v4h1a1 1 0 0 1 0 2Z"/>
                </svg>
                <span class="sr-only">Info</span>
                <div>
                    <span class="font-medium text-xl">جستجوی <span class = "font-iranBlack text-2xl">${searchResult}</span> یافت نشد! <span>لطفا واژه های دیگری برای جستجو پیدا کنید</span> </span> 
                </div>
                </div>`;
      return;
    }

    searchResultWrapper.className = "grid grid-cols-12 gap-y-3 gap-x-3 justify-items-center";

    data.forEach(tour => {
      const originalPrice   = Number(tour.price ?? 0);
      const offerPercentage = Number(tour.offer ?? 0);
      const hasOffer        = offerPercentage > 0;
      const discountedPrice = Math.round(originalPrice - (originalPrice * offerPercentage / 100));

      const cardHTML = `
        <div data-tour-id-card="${tour.id}" data-original-price="${originalPrice}"
          class="relative col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-3xl border-gray-300 px-3 xl:px-4 py-2 xl:py-3">
          <div>
            <a href="tourDetails.html?id=${tour.id}">
              <img class="rounded-3xl" src="${tour.picture}" alt="${tour.name}">
            </a>

            <div class="flex justify-between items-center my-2.5">
              <h3 class="text-xl font-iranSemi">${tour.name}</h3>
              <div>
                <span class="flex gap-x-1">
                  <img class="w-6 h-6" src="/images/icon/icons8-star.gif">
                  <span class="text-xl">${convertScoreToPersian(tour.score)}</span>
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
              ${
                hasOffer
                  ? `
                    <div class="flex flex-col">
                      <div class="flex items-center">
                        <span class="text-xl opacity-40 line-through">${formatPriceInPersian(originalPrice)}</span>
                        <span class="text-black text-opacity-40 pr-1">هر فرد</span>
                      </div>
                      <div>
                        <span class="text-xl text-[#5264FF]">${formatPriceInPersian(discountedPrice)}</span>
                        <span class="text-black text-opacity-40">هر فرد</span>
                      </div>
                    </div>`
                  : `<div><span class="text-xl">${formatPriceInPersian(originalPrice)}</span><span class="text-black text-opacity-40">هر فرد</span></div>`
              }

              <div onclick="handleBasketClick(${tour.id})" class="w-12 xl:w-14 h-12 xl:h-14 bg-[#5264FF] rounded-full flex justify-center items-center cursor-pointer">
                <svg class="w-8 h-8 text-white"><use href="#plus"></use></svg>
              </div>
            </div>
          </div>

          ${hasOffer ? `
            <div class="absolute top-[14px] right-5 offer">
              <img class="relative md:[83px] w-16" src="/images/image/Vector.png">
              <div class="flex flex-col justify-center items-center text-white bottom-[7px] right-3 absolute">
                <span class="font-iranBold text-lg">${toPersianDigits(offerPercentage)}%</span>
                <span class="text-sm">تخفیف</span>
              </div>
            </div>

            <div class="flex justify-center items-center py-4">
              <div class="flex-grow h-[1px] bg-[#ff8f50] mx-4"></div>
              <div id="search-timer-${tour.id}" class="text-[#ff8f50] font-iranBold text-xl"></div>
              <div class="flex-grow h-[1px] bg-[#ff8f50] mx-4"></div>
            </div>` : ``}
        </div>
      `;

      searchResultWrapper.insertAdjacentHTML("beforeend", cardHTML);

      if (hasOffer && tour.discount_end_date) {
        startDiscountTimer_Search(`search-timer-${tour.id}`, tour.discount_end_date, tour);
      }
    });
  } catch (error) {
    console.error("Error fetching search results:", error.message);
    searchResultWrapper.innerHTML = `<div class="text-red-500">خطا در بارگذاری نتایج جستجو</div>`;
  }
};


document.addEventListener('DOMContentLoaded', () => {
    searchGlobalTours();
});


const handleBasketClick = async (tourId) => {
    
    const basketelem = document.getElementById("orders");

    if (!basketelem) {
        console.warn("Basket element not found");
        return;
    }

    try {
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

                // بررسی امن localStorage
                if (userId && basketelem) {
                    let currentCount = 0;
                    try {
                        currentCount = Number(localStorage.getItem("count")) || 0;
                        currentCount++;
                        localStorage.setItem("count", currentCount.toString());
                        basketelem.textContent = formatPriceInPersian ? formatPriceInPersian(currentCount) : currentCount;
                    } catch (storageError) {
                        console.warn("localStorage not available:", storageError);
                        basketelem.textContent = "1";
                    }
                } else {
                    try {
                        localStorage.setItem("count", "0");
                    } catch (storageError) {
                        console.warn("localStorage not available:", storageError);
                    }
                }
            }
        } else {
            const swalResult = await showSwal("این تور از قبل در صف انتظار میباشد", "error", "سفارش‌ها");
            if (swalResult.isConfirmed) {
                window.location.href = "/order.html";
            }
        }
    } catch (error) {
        console.error("Error in handleBasketClick:", error);
        await showSwal("خطا در اضافه کردن به سبد خرید: " + error.message, "error", "باشه");
    }
}

export {
    searchGlobalTours, handleBasketClick
}