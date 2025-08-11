import { data } from "autoprefixer";
import { supabase } from "../../../lib/supabaseClient.js";
import { toPersianDigits, convertScoreToPersian, formatGregorianToPersianShort, formatPriceInPersian, getUrlParams, showSwal } from "./public.js";
import { getAllOrders } from "../panelUser/funcs/orders.js";

const commentsWrapper = document.getElementById("comments-wrapper")
const showAllComments = document.getElementById("show-all-comments")
const mostSellWrapper = document.getElementById("most-sell-wrapper");



let countTour = localStorage.getItem("count")

let statusFilter = null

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


const getAndShowPupularTours = async () => {
    const pupularWrapper = document.getElementById("pupular-wrapper");

    pupularWrapper.innerHTML = '';
    for (let i = 0; i < 4; i++) {
        pupularWrapper.insertAdjacentHTML("beforeend", skeletonHTML);
    }

    let { data: popularToursData, error } = await supabase
        .from('tours')
        .select('*')
        .eq('isPupular', true);

    if (error) {
        console.error("Error fetching popular tours:", error.message);
        pupularWrapper.innerHTML = `<p class="text-red-500 text-center w-full">خطا در بارگذاری اطلاعات تورهای محبوب!</p>`;
        return;
    }

    pupularWrapper.innerHTML = '';

    if (popularToursData.length > 0) {
        popularToursData.forEach(tour => {
            pupularWrapper.insertAdjacentHTML("beforeend", `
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
    } else {
        pupularWrapper.innerHTML = `<p class="text-center w-full">در حال حاضر هیچ توری به عنوان محبوب وجود ندارد.</p>`;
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

const getAndShowMostSellTours = async () => {

    let { data: mostSellToursData, error } = await supabase
        .from('tours')
        .select('*')
        .eq('isMostSell', true);


    mostSellToursData.forEach(tour => {

        mostSellWrapper.insertAdjacentHTML("beforeend", `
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

const mostSellTursFilter = async () => {
    const tourFilterBtn = document.querySelectorAll(".tour-filter")

    tourFilterBtn.forEach(filter => {
        filter.addEventListener("click", e => {
            e.preventDefault()
            tourFilterBtn.forEach(filter => {
                filter.classList.remove("active-tour")
            })
            e.target.classList.add("active-tour")
            statusFilter = e.currentTarget.dataset.filter
            mostSellWrapper.textContent = ''
            showFilteredMostSell()
        })
    })

}

const showFilteredMostSell = async () => {

    mostSellWrapper.innerHTML = '';
    for (let i = 0; i < 3; i++) {
        mostSellWrapper.insertAdjacentHTML("beforeend", skeletonHTML);
    }
    const { data: filteredTour, error: err } = await supabase.from("tours").select("*").eq("continent", statusFilter).eq("isMostSell", true)


    mostSellWrapper.textContent = ''
    filteredTour.forEach(tour => {

        mostSellWrapper.insertAdjacentHTML("beforeend", `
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

    if (!mostSellWrapper.textContent) {
        getAndShowMostSellTours()
    }

}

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
   console.log("submitUserComment function called") // برای debug
    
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

        console.log("Form values:", { name, username, email, body }); // برای debug

        // اعتبارسنجی فیلدها
        if (!name || !username || !email || !body) {
            await showSwal("لطفاً تمام فیلدهای نام، نام کاربری، و نظر را پر کنید.", "warning", "باشه");
            return;
        }

        // نمایش loading
        await showSwal("در حال ارسال نظر...", "info", null, true); // loading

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
        
        console.log("Inserting comment:", commentToInsert); // برای debug
        
        // ارسال نظر به پایگاه داده
        const { data, error } = await supabase
            .from("comments")
            .insert([commentToInsert])
            .select('*')
            .single();

        if (error) {
            throw error;
        }

        console.log("Comment inserted successfully:", data); // برای debug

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
    getAndShowPupularTours, getAllComments, closeOrOpenComments, getAndShowMostSellTours, mostSellTursFilter, showFilteredMostSell, handleBasketClick, submitUserComment, scrollToCommentSection
}