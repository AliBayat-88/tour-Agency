import { supabase } from "../../../../lib/supabaseClient"
import { convertScoreToPersian, formatPriceInPersian, showSwal } from "../../funcs/public"

const tourListOrders = document.getElementById("tour-list-orders")

const logOut = () => {
    localStorage.removeItem("sb-thxzgloofewcbsmkfjsy-auth-token")
    return true
}

const getUserData = async () => {
    const userName = document.querySelectorAll(".userName")
    const phoneNumber = document.querySelectorAll(".phone-number")

    const { data: { user }, error: authError } = await supabase.auth.getUser();


    const { data: userInfo, error: err } = await supabase.from("profile").select("*").eq("id", user.id).single()

    userName.forEach(name => {
        name.textContent = userInfo.name
    })
    phoneNumber.forEach(phone => {
        phone.textContent = userInfo.phoneNumber
    })
}

const getAllOrders = async () => {

    const { data: { user } } = await supabase.auth.getUser();
    const { data: userOrderData, error: err } = await supabase
        .from("orders")
        .select(`
    id,
    quantity,
    created_at,
    isPaid,
    tours (
        id,
        price,
        score,
        name,
        offer
    )
`).eq("user_id", user.id)

    userOrderData.forEach((order, index) => {
        const tourPrice = order.tours.price;
        const tourOffer = Number(order.tours.offer);
        const finalPrice = tourOffer > 0 ? (tourPrice - (tourPrice * tourOffer / 100)) : tourPrice;

        tourListOrders.insertAdjacentHTML("beforeend", `
        <tr class="child:text-sm child:lg:text-base">
            <td class="p-1.5 sm:p-2 lg:p-3 text-center">${formatPriceInPersian(index++)}</td>
            <td class="p-1.5 sm:p-2 lg:p-3 text-center">${order.tours.name.slice(4)}</td>
            <td class="p-1.5 sm:p-2 lg:p-3 text-center">${formatPriceInPersian(finalPrice)}</td>
            <td class="p-1.5 sm:p-2 lg:p-3 text-center">${convertScoreToPersian(order.tours.score)}</td>
            <td class="p-1.5 sm:p-2 lg:p-3 text-center">
            ${order.isPaid === false ? `
                <span class=" sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5  sm:py-1 lg:py-1.5 sm:bg-purple-200 sm:bg-opacity-40 rounded-xl text-primary">انتظار</span>
                `: `
                    <span class=" sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5  sm:py-1 lg:py-1.5 sm:bg-green-200 sm:bg-opacity-40 rounded-xl text-green-500">پرداخت شده</span>
                `}
            </td>
        </tr>
    `)
    })

};

const filterUsersOrders = async (filterSort, statusFilter) => {

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    const { data: userOrderData, error: err } = await supabase
        .from("orders")
        .select(`
            id,           
            quantity,    
            created_at,  
            isPaid, 
            tours (       
                id,      
                price,    
                score ,
                name    
            )
        `).eq('user_id', user.id);

    let filteredOrders = [...userOrderData]

    if (filterSort === "cheapest") {
        filteredOrders.sort((a, b) => a.tours.price - b.tours.price)

    } else if (filterSort === "most expensive") {
        filteredOrders.sort((a, b) => b.tours.price - a.tours.price)

    } else if (filterSort === "score") {
        filteredOrders.sort((a, b) => b.tours.score - a.tours.score)
    } else {
        filteredOrders = filteredOrders
    }

    if (filterSort === "paid") {
        filteredOrders = filteredOrders.filter(order => order.isPaid === true)
    } else if (filterSort === "expectation") {
        filteredOrders = filteredOrders.filter(order => order.isPaid === false)
    } else {
        filteredOrders = filteredOrders
    }

    tourListOrders.textContent = ''
    filteredOrders.forEach((order, index) => {
        tourListOrders.insertAdjacentHTML("beforeend", `
                <tr class="child:text-sm child:lg:text-base">
                        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${formatPriceInPersian(index++)}</td>
                        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${order.tours.name.slice(4)}</td>
                        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${formatPriceInPersian(order.tours.price)}</td>
                        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${convertScoreToPersian(order.tours.score)}</td>
                        <td class="p-1.5 sm:p-2 lg:p-3 text-center">
                        ${!order.isPaid ? `
                              <span class=" sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5  sm:py-1 lg:py-1.5 sm:bg-purple-200 sm:bg-opacity-40 rounded-xl text-primary">انتظار</span>
                            `: `
                                <span class=" sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5  sm:py-1 lg:py-1.5 sm:bg-green-200 sm:bg-opacity-40 rounded-xl text-green-500">پرداخت شده</span>
                            `}
                      
                        </td>
                    </tr>
            `)
    })

}

const removeAllUserOrders = async () => {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) {
        console.error("Error getting user or user not logged in:", userError?.message || "User not found.");
        showSwal("شما وارد حساب کاربری نشده‌اید.", "error", "باشه");
        return;
    }
    const userId = user.id;

    const { data: deletedOrders, error: err } = await supabase
        .from("orders")
        .delete()
        .eq('user_id', userId); 

    if (err) {
        console.error("Error deleting user orders:", err.message);
        showSwal("خطا در حذف سفارش‌ها: " + err.message, "error", "باشه");
        return;
    }

    let showSwalResult = await showSwal("سفارش‌های شما با موفقیت حذف گردید", "success", "باشه");

    if (showSwalResult.isConfirmed) {
        tourListOrders.textContent = '';
        localStorage.removeItem("count");
        localStorage.setItem("count", 0);
        location.href = "/index.html";
    }
};


export {
    logOut, getUserData, getAllOrders, filterUsersOrders, removeAllUserOrders
}