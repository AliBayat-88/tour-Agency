import { supabase } from "../../../lib/supabaseClient.js";
import { toPersianDigits, convertScoreToPersian, formatGregorianToPersianShort, formatPriceInPersian, getUrlParams, showSwal } from "./public.js";

let countTour = localStorage.getItem("count")

const searchGlobalTours = async () => {
    // اضافه کردن تایمر برای اطمینان از لود شدن DOM
    if (document.readyState === 'loading') {
        await new Promise(resolve => {
            document.addEventListener('DOMContentLoaded', resolve);
        });
    }

    // 1. بررسی وجود المان‌ها با retry logic
    let searchResultWrapper = document.getElementById("serach-result");
    let searchTitle = document.getElementById("search-title");

    // اگر المان‌ها پیدا نشدند، کمی صبر کن و دوباره تلاش کن
    if (!searchResultWrapper || !searchTitle) {
        await new Promise(resolve => setTimeout(resolve, 100));
        searchResultWrapper = document.getElementById("serach-result");
        searchTitle = document.getElementById("search-title");
    }

    console.log("Elements found:", { searchResultWrapper, searchTitle });

    if (!searchResultWrapper || !searchTitle) {
        console.warn("Search result wrapper or title not found after retry.");
        return;
    }

    const searchResult = new URLSearchParams(window.location.search).get("resultSearch");
    console.log("Search term:", searchResult);
    
    // 2. بررسی دقیق مقدار جستجو
    if (!searchResult || searchResult.trim() === '') {
        searchTitle.textContent = "نتیجه جستجو:";
        searchResultWrapper.className = "flex justify-center";
        searchResultWrapper.innerHTML = `
            <div class="flex items-center w-max p-4 mb-4 text-sm text-red-800 border border-red-300 rounded-lg bg-red-50">
                <svg class="shrink-0 inline w-8 h-8 me-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM9.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 15H8a1 1 0 0 1 0-2h1v-3H8a1 1 0 0 1 0-2h2a1 1 0 0 1 1 1v4h1a1 1 0 0 1 0 2Z"/>
                </svg>
                <span class="sr-only">Info</span>
                <div>
                    <span class="font-medium text-xl">لطفاً یک کلمه برای جستجو وارد کنید.</span> 
                </div>
            </div>
        `;
        return;
    }

    try {
        console.log("Starting search for:", searchResult);
        
        const { data, error } = await supabase
            .from("tours")
            .select("*")
            .ilike("name", `%${searchResult}%`);

        console.log("Search results:", { data, error });

        if (error) {
            throw error;
        }

        // 3. نمایش نتایج
        if (!data || data.length === 0) {
            searchTitle.textContent = `نتیجه جستجوی "${searchResult}" :`;
            searchResultWrapper.className = "flex justify-center";
            searchResultWrapper.innerHTML = `
                <div class="flex items-center w-max p-4 mb-4 text-sm text-red-800 border border-red-300 rounded-lg bg-red-50">
                    <svg class="shrink-0 inline w-8 h-8 me-3" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 .5a9.5 9.5 0 1 0 9.5 9.5A9.51 9.51 0 0 0 10 .5ZM9.5 4a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM12 15H8a1 1 0 0 1 0-2h1v-3H8a1 1 0 0 1 0-2h2a1 1 0 0 1 1 1v4h1a1 1 0 0 1 0 2Z"/>
                    </svg>
                    <span class="sr-only">Info</span>
                    <div>
                        <span class="font-medium text-xl">جستجوی <span class="font-iranBlack text-2xl">${searchResult}</span> یافت نشد! <span>لطفا واژه های دیگری برای جستجو پیدا کنید</span></span> 
                    </div>
                </div>
            `;
        } else {
            searchTitle.textContent = `نتیجه جستجوی "${searchResult}" :`;
            searchResultWrapper.className = "grid grid-cols-12 gap-y-3 gap-x-3 justify-items-center";
            searchResultWrapper.innerHTML = '';
            
            console.log("Rendering", data.length, "tours");
            
            data.forEach(tour => {
                searchResultWrapper.insertAdjacentHTML("beforeend", `
                    <div class="relative col-span-12 md:col-span-6 lg:col-span-4 xl:col-span-3 border rounded-3xl border-gray-300 px-3 xl:px-4 py-2 xl:py-3">
                        <div>
                            <a href="tourDetails.html?id=${tour.id}" class="">
                                <img class="rounded-3xl" src="${tour.picture}" alt="${tour.name}">
                            </a>
                            <div class="flex justify-between items-center my-2.5">
                                <h3 class="text-xl font-iranSemi">${tour.name}</h3>
                                <div>
                                    <span class="flex items-center gap-x-1">
                                        <img class="w-6 h-6" src="/images/icon/icons8-star-48.png" alt="">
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
                                <div onclick="handleBasketClick(${tour.id})"
                                    class="w-12 xl:w-14 h-12 xl:h-14 bg-[#5264FF] hover:opacity-85 transition-opacity rounded-full flex justify-center items-center cursor-pointer">
                                    <svg class="w-8 h-8 text-white">
                                        <use href="#plus"></use>
                                    </svg>
                                </div>
                            </div>
                        </div>
                        ${Number(tour.offer) > 0 ? `  
                          <div class="absolute top-[14px] right-5">
                                    <img class="relative md:[83px] w-16" src="/images/image/Vector.png" alt="">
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
        }
    } catch (error) {
        console.error("Error fetching search results:", error.message);
        if (searchResultWrapper) {
            searchResultWrapper.className = "flex justify-center";
            searchResultWrapper.innerHTML = `
                <div class="text-center text-red-500 p-8">
                    <p>خطا در بارگذاری نتایج جستجو: ${error.message}</p>
                </div>
            `;
        }
    }
};

const handleBasketClick = async (tourId) => {
    console.log("Adding tour to basket:", tourId);
    
    const basketelem = document.getElementById("orders");

    // بررسی وجود المان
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