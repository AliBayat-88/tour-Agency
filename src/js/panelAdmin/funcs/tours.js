import { supabase } from "../../../../lib/supabaseClient"
import { convertScoreToPersian, formatPriceInPersian, showSwal } from "../../funcs/public.js";

const tourList = document.getElementById("tour-list")

const getNumericValue = (input) => {
    return input.value.trim() === "" ? null : Number(input.value);
}

const addTour = async () => {
    const tournameInput = document.getElementById("tour-name");
    const tourpriceInput = document.getElementById("tour-price");
    const tourdescriptionInput = document.getElementById("tour-description");
    const datestartInput = document.getElementById("date-start");
    const dateendInput = document.getElementById("date-end");
    const daysInput = document.getElementById("days");
    const nightsInput = document.getElementById("nights");
    const tourcontinentInput = document.getElementById("tour-continent");
    const tourscoreInput = document.getElementById("tour-score");
    const tourDestinationInput = document.getElementById("country-destination");
    const tourofferInput = document.getElementById("tour-offer");

    const tourpictureFile = document.getElementById("tour-picture").files[0];
    const touriconFile = document.getElementById("tour-icon").files[0];

    if (!tournameInput.value.trim() || !tourpriceInput.value.trim() || !tourdescriptionInput.value.trim() || tourcontinentInput.value === "-1" || !tourpictureFile) {
        await showSwal("لطفاً فیلدهای ضروری (نام، قیمت، توضیحات، دسته‌بندی و عکس) را پر کنید.", "error", "باشه");
        return;
    }

    const tourprice = getNumericValue(tourpriceInput);
    const days = getNumericValue(daysInput);
    const nights = getNumericValue(nightsInput);
    const tourscore = getNumericValue(tourscoreInput);
    const touroffer = getNumericValue(tourofferInput);

    try {
        let tourPictureUrl = null;
        let tourIconUrl = null;

        const tourPicturePath = `tours_pictures/${Date.now()}_${tourpictureFile.name}`;
        const { error: uploadError1 } = await supabase.storage
            .from('tour-picture')
            .upload(tourPicturePath, tourpictureFile);

        if (uploadError1) {
            console.error("خطا در آپلود عکس تور:", uploadError1.message);
            throw new Error("خطا در آپلود عکس تور! " + uploadError1.message);
        }

        const { data: publicUrlData1 } = supabase.storage
            .from('tour-picture')
            .getPublicUrl(tourPicturePath);
        tourPictureUrl = publicUrlData1.publicUrl;

        if (touriconFile) {
            const tourIconPath = `tour_icons/${Date.now()}_${touriconFile.name}`;
            const { error: uploadError2 } = await supabase.storage
                .from('tour-picture')
                .upload(tourIconPath, touriconFile);

            if (uploadError2) {
                console.error("خطا در آپلود آیکون تور:", uploadError2.message);
                throw new Error("خطا در آپلود آیکون تور! " + uploadError2.message);
            }

            const { data: publicUrlData2 } = supabase.storage
                .from('tour-picture')
                .getPublicUrl(tourIconPath);
            tourIconUrl = publicUrlData2.publicUrl;
        }

        const isPopular = tourscore !== null && tourscore >= 4.5;
        const isMostSell = tourprice !== null && tourprice < 30000000;

        const { error: insertError } = await supabase
            .from('tours')
            .insert({
                name: tournameInput.value,
                price: tourprice,
                checkTour: tourdescriptionInput.value,
                dateStart: datestartInput.value,
                dateEnd: dateendInput.value,
                howDay: days,
                howNight: nights,
                continent: tourcontinentInput.value,
                score: tourscore,
                country: tourDestinationInput.value,
                offer: touroffer,
                picture: tourPictureUrl,
                countryIcon: tourIconUrl,
                isPupular: isPopular,
                isMostSell: isMostSell
            });

        if (insertError) {
            console.error("خطا در ثبت تور:", insertError.message);
            throw new Error("خطا در ثبت اطلاعات تور در دیتابیس! " + insertError.message);
        }

        let swalResult = await showSwal("تور با موفقیت اضافه شد!", "success", "باشه");
        if (swalResult.isConfirmed) {
            tourList.textContent = ''
            getAllTours()
        }

    } catch (error) {
        await showSwal(error.message, "error", "باشه");
    }
}

const renderTours = (tours) => {

    tourList.textContent = '';

    tours.forEach((tour, index) => {
        tourList.insertAdjacentHTML("beforeend", `
            <tr class="child:text-lg">
                <td class="p-3 text-center">${formatPriceInPersian(index++)}</td>
                <td class="p-3 text-center"><span>${tour.name.slice(4)}</span></td>
                <td class="p-3 text-center">${formatPriceInPersian(tour.price)}</td>
                <td class="p-3 text-center">${Number(tour.offer) !== 0 ? `%${formatPriceInPersian(tour.offer)}` : "ندارد"}</td>
                <td class="p-3 text-center">${tour.continent}</td>
                <td class="p-3 text-center">${convertScoreToPersian(tour.score)}</td>
                <td class="p-3 text-center">${formatPriceInPersian(tour.howDay + tour.howNight)}</td>
                <td class="p-3 text-center">
                    <button onclick = editTour(${tour.id}) type="button" class="text-white bg-primary hover:opacity-70 focus:outline-none focus:ring-4 rounded-full text-lg transition-opacity px-5 py-2.5 text-center">ویرایش</button>
                </td>
                <td class="p-3 text-center">
                   <button data-tour-id="${tour.id}" type="button" class="remove-btn text-white bg-red-500 hover:bg-red-600 transition-colors focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">حذف</button>
                </td>
            </tr>
        `);
    });

    const removeButtons = document.querySelectorAll('.remove-btn');
    removeButtons.forEach(button => {
        button.addEventListener('click', async (e) => {
            const tourId = e.target.dataset.tourId;
            await removeTour(tourId);
        });
    });
};

const getAllTours = async () => {
    const { data: tours, error: err } = await supabase.from("tours").select("*");
    if (err) {
        console.error("Error fetching tours:", err.message);
        return;
    }
    renderTours(tours);
};

const removeTour = async (tourId) => {
    const { data: deleteTour, error: err } = await supabase.from("tours").delete().eq("id", tourId).select();

    if (deleteTour && deleteTour.length > 0) {
        const swalResult = await showSwal("تور با موفقیت حذف شد.", "success", "باشه");
        if (swalResult.isConfirmed) {
            getAllTours(); 
        }
    } else if (err) {
        console.error("Error during deletion:", err);
    } else {
        getAllTours(); 
    }
};

const editTour = async (tourId) => {
    const { data: tour, error } = await supabase.from("tours").select("*").eq("id", tourId).single();

    if (error) {
        await showSwal("خطا در دریافت اطلاعات تور!", "error", "باشه");
        return;
    }

    const { value: formValues } = await Swal.fire({
        title: 'ویرایش اطلاعات تور',
        html:
            `<input id="swal-input1" class="swal2-input" placeholder="نام تور" value="${tour.name}">` +
            `<input id="swal-input2" class="swal2-input" placeholder="قیمت" value="${tour.price}">` +
            `<input id="swal-input3" class="swal2-input" placeholder="تخفیف" value="${tour.offer}">`,
        focusConfirm: false,
        showCancelButton: true,
        confirmButtonText: 'ذخیره تغییرات',
        cancelButtonText: 'انصراف',
        preConfirm: () => {
            return [
                document.getElementById('swal-input1').value,
                document.getElementById('swal-input2').value,
                document.getElementById('swal-input3').value
            ];
        }
    });

    if (formValues) {
        const [name, price, offer] = formValues;

        const { error: updateError } = await supabase
            .from('tours')
            .update({ name: name, price: price, offer: offer })
            .eq('id', tourId);

        if (updateError) {
            await showSwal("خطا در به‌روزرسانی تور!", "error", "باشه");
        } else {
            await showSwal("تور با موفقیت به‌روزرسانی شد!", "success", "باشه");
            getAllTours();
        }
    }
};

const determindFinalSearchValue = async (value) => {
    const { data: tours, error: err } = await supabase.from("tours").select("*")
    const filteredTours = tours.filter(tour => tour.name.includes(value));
    renderTours(filteredTours);
};

const alternativeAdminInfo = async () => {
    const adminName = document.getElementById("admin-name")
    const adminPhone = document.getElementById("admin-phone")
    const { data: { user }, error: err } = await supabase.auth.getUser()

    const { data: adminInfo, error } = await supabase.from("profile").select("*").eq("id", user.id)

    if (adminInfo && adminInfo.length > 0) {
        adminName.textContent = adminInfo[0].name
        adminPhone.textContent = formatPriceInPersian(adminInfo[0].phoneNumber)
    } else {
        console.error("اطلاعات ادمین پیدا نشد.");
    }
}

const setMenuItemStyle = () => {
   const menuItems = document.querySelectorAll(".click-menu");
    const currentPath = window.location.pathname.split('/').pop();

    menuItems.forEach(item => {
        const link = item.querySelector("a");
        if (link) {
            if (link.getAttribute("href") === currentPath) {
                item.classList.add("active-menu");

                link.classList.remove("text-violet-300", "hover:text-white", "hover:bg-violet-800");
                link.classList.add("text-violet-100", "bg-violet-800");

            } else {
                item.classList.remove("active-menu");
                link.classList.remove("text-violet-100", "bg-violet-800");
                link.classList.add("text-violet-300", "hover:text-white", "hover:bg-violet-800");
            }
        }
    });
}

const manageBars = () => {
    const adminBars = document.getElementById("admin-bars")
    const sidebar = document.getElementById("sidebar")
    const xMark = document.getElementById("x-mark")

    adminBars.addEventListener("click" , e => {
        sidebar.classList.remove("translate-x-[110%]")
    })

    xMark.addEventListener('click' , e => {
        sidebar.classList.add("translate-x-[110%]")
    })

}


export {
    addTour, getAllTours, determindFinalSearchValue, editTour, alternativeAdminInfo, setMenuItemStyle,manageBars
}