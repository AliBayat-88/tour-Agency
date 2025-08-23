import { logOut, getUserData, removeAllUserOrders } from "./funcs/orders.js"
import { setupUser } from "../funcs/register.js"
import { getAllOrders, filterUsersOrders } from "./funcs/orders.js"
import { showSwal } from "../funcs/public.js"

let filterSort = null
let statusFilter = null


window.addEventListener("DOMContentLoaded", () => {
    const logoutBtn = document.getElementById("logout-btn")
    const logoutBtnMobile = document.getElementById("logout-btn-mobile")
    const clearAllOrders = document.getElementById("clear-all-orders")
    const tourListOrders = document.getElementById("tour-list-orders")
    


    logoutBtn.addEventListener("click", async e => {
        e.preventDefault()
        let swalResult = await showSwal("از خروج اطمینان دارید؟", "warning", "بله")
        if (swalResult.isConfirmed) {
            await logOut()
            location.href = "/index.html"
            await setupUser()
        }

    })

    logoutBtnMobile.addEventListener("click", async e => {
        e.preventDefault()
        let swalResult = await showSwal("از خروج اطمینان دارید؟", "warning", "بله")
        if (swalResult.isConfirmed) {
            await logOut()
            location.href = "/index.html"
            await setupUser()
        }

    })

    getAllOrders()
    getUserData()
    const sortFilterElement = document.getElementById("sort-filter");
    const statusFilterElement = document.getElementById("status-filter");

    filterSort = "all"

   // متغیرهای global برای نگهداری مقادیر فیلتر
let currentFilterSort = null;
let currentStatusFilter = null;

// Event listener برای مرتب‌سازی (قیمت، امتیاز و...)
sortFilterElement.addEventListener("change", (e) => {
    currentFilterSort = e.target.value;
    console.log("Sort changed to:", currentFilterSort);
    // فراخوانی با هر دو پارامتر
    filterUsersOrders(currentFilterSort, currentStatusFilter);
});

// Event listener برای وضعیت پرداخت
statusFilterElement.addEventListener("change", (e) => {
    currentStatusFilter = e.target.value; // ✅ statusFilter درست
    console.log("Status changed to:", currentStatusFilter);
    // فراخوانی با هر دو پارامتر
    filterUsersOrders(currentFilterSort, currentStatusFilter);
});

// تابع کمکی برای ریست کردن فیلترها
function resetFilters() {
    currentFilterSort = null;
    currentStatusFilter = null;
    getAllOrders(); // نمایش همه سفارشات
}

// مثال استفاده:
// اگر می‌خواید فقط یکی رو فیلتر کنید:
function applyOnlyStatusFilter(status) {
    currentStatusFilter = status;
    filterUsersOrders(currentFilterSort, currentStatusFilter);
}

function applyOnlySortFilter(sort) {
    currentFilterSort = sort;
    filterUsersOrders(currentFilterSort, currentStatusFilter);
}

    clearAllOrders.addEventListener("click", () => {
        removeAllUserOrders()
    })

})

const navOpenBtn = document.querySelectorAll(".nav-open-btn")
const navMenu = document.querySelectorAll(".nav-menu")
const navCloseBtn = document.querySelectorAll(".nav-close-btn")

navOpenBtn.forEach(btn => {
    btn.addEventListener("click", () => {
        navMenu.forEach(nav => {
            nav.classList.remove('-right-[485px]')
            nav.classList.add('right-0')
            nav.classList.add('transition-all')
            nav.classList.add('duration-500')
            nav.classList.add('easy-in')
        })
    })
})

navCloseBtn.forEach(btn => {
    btn.addEventListener("click", () => {
        navMenu.forEach(nav => {
            nav.classList.add('-right-[485px]')
            nav.classList.remove('right-0')
        })
    })
})


