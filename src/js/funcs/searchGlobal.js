import { supabase } from "../../../lib/supabaseClient.js";
import { toPersianDigits, convertScoreToPersian, formatGregorianToPersianShort, formatPriceInPersian, getUrlParams, showSwal } from "./public.js";

let countTour = localStorage.getItem("count")

const searchGlobalTours = async () => {
    // 1. بررسی وجود المان‌ها
    const serachResultWrapper = document.getElementById("serach-result");
    const searchTitle = document.getElementById("search-title");

    if (!serachResultWrapper || !searchTitle) {
        console.warn("Search result wrapper or title not found.");
        return; // اگر المان‌ها وجود نداشتند، از تابع خارج شوید
    }

    const searchResult = new URLSearchParams(window.location.search).get("resultSearch");
    
    // 2. بررسی دقیق مقدار جستجو
    if (!searchResult || searchResult.trim() === '') {
        searchTitle.textContent = "نتیجه جستجو:";
        serachResultWrapper.className = "flex justify-center";
        serachResultWrapper.innerHTML = `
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
        const { data, error } = await supabase
            .from("tours")
            .select("*")
            .ilike("name", `%${searchResult}%`);

        if (error) {
            throw error; // اگر خطایی در ارتباط با Supabase رخ داد، آن را به catch بفرست
        }

        // 3. نمایش نتایج
        if (!data || data.length === 0) {
            searchTitle.textContent = `نتیجه جستجوی "${searchResult}" :`;
            serachResultWrapper.className = "flex justify-center";
            serachResultWrapper.innerHTML = `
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
            serachResultWrapper.className = "grid grid-cols-12 gap-y-3 gap-x-3 justify-items-center";
            serachResultWrapper.innerHTML = ''; // محتوای قبلی را پاک کنید
            data.forEach(tour => {
                serachResultWrapper.insertAdjacentHTML("beforeend", `
                    `);
            });
        }
    } catch (error) {
        console.error("Error fetching search results:", error.message);
        serachResultWrapper.className = "flex justify-center";
        serachResultWrapper.innerHTML = `
            <div class="text-center text-red-500 p-8">
                <p>خطا در بارگذاری نتایج جستجو</p>
            </div>
        `;
    }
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
        .eq("isPaid" , false)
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
        let swalResult = showSwal("این تور از قبل در صف انتظار میباشد" , "error" , "سفارش‌ها" , )
        if(swalResult.isConfirmed){
            location.href = "/order.html"
        }

    }




}

export {
    searchGlobalTours, handleBasketClick
}