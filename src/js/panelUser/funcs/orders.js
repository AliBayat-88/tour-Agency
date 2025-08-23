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
        phone.textContent = formatPriceInPersian(userInfo.phoneNumber)
    })
}

const getAllOrders = async () => {
  const tourListOrders = document.getElementById("tour-list-orders");
  if (!tourListOrders) {
    console.error("#tourListOrders not found");
    return;
  }
  tourListOrders.innerHTML = "";

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) {
    tourListOrders.insertAdjacentHTML(
      "beforeend",
      `<tr><td colspan="5" class="text-center">برای دیدن سفارشات وارد شوید.</td></tr>`
    );
    return;
  }

  // نسخه‌ی ساده: اگر FK از orders.tour_id به tours.id داری، همین جواب می‌دهد
  const { data: rows, error } = await supabase
    .from("orders")
    .select(`
      id,
      quantity,
      created_at,
      isPaid,
      total_price,
      tour_id,
      tours (
        id,
        price,
        score,
        name,
        offer
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching orders:", error);
    tourListOrders.insertAdjacentHTML(
      "beforeend",
      `<tr><td colspan="5" class="text-center text-red-500">خطا در بارگذاری سفارشات.</td></tr>`
    );
    return;
  }

  if (!rows || rows.length === 0) {
    tourListOrders.insertAdjacentHTML(
      "beforeend",
      `<tr><td colspan="5" class="text-center">هیچ سفارشی ثبت نشده است.</td></tr>`
    );
    return;
  }

  rows.forEach((order, idx) => {
    const tourObj = order.tours; // ممکنه null باشه اگر رابطه درست تنظیم نشده
    const tourName = tourObj?.name ?? `تور #${order.tour_id}`;
    const basePrice = Number(tourObj?.price ?? 0);
    const offerPct  = Number(tourObj?.offer ?? 0);

    // اگر total_price در سفارش ذخیره شده، همونو نمایش بده؛ وگرنه از قیمت/تخفیف تور محاسبه کن
    const unitPrice = (typeof order.total_price === "number" && !Number.isNaN(order.total_price))
      ? order.total_price
      : Math.round(basePrice - (basePrice * offerPct / 100));

    const qty = Number(order.quantity ?? 1);
    const finalPriceForRow = unitPrice * qty;

    tourListOrders.insertAdjacentHTML(
      "beforeend",
      `
      <tr class="child:text-sm child:lg:text-base">
        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${formatPriceInPersian(idx + 1)}</td>
        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${tourName}</td>
        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${Number(!order.total_price) ? `${Number(order.tours.offer > 0) ? formatPriceInPersian(order.tours.price - (order.tours.price * order.tours.offer / 100)) : formatPriceInPersian(order.tours.price)}` :formatPriceInPersian(finalPriceForRow)}</td>
        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${convertScoreToPersian(tourObj?.score ?? 0)}</td>
        <td class="p-1.5 sm:p-2 lg:p-3 text-center">
          ${
            order.isPaid
              ? `<span class="sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5 sm:py-1 lg:py-1.5 sm:bg-green-200 sm:bg-opacity-40 rounded-xl text-green-500">پرداخت شده</span>`
              : `<span class="sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5 sm:py-1 lg:py-1.5 sm:bg-purple-200 sm:bg-opacity-40 rounded-xl text-primary">انتظار</span>`
          }
        </td>
      </tr>
      `
    );
  });
};

const filterUsersOrders = async (filterSort = null, statusFilter = null) => {
  console.log("🚀 Filter called with:", { filterSort, statusFilter });
  
  const tourListOrders = document.getElementById("tour-list-orders");
  if (!tourListOrders) {
    console.error("#tour-list-orders not found");
    return;
  }

  const { data: { user }, error: authErr } = await supabase.auth.getUser();
  if (authErr || !user) {
    tourListOrders.innerHTML = `<tr><td colspan="5" class="text-center">برای دیدن سفارشات وارد شوید.</td></tr>`;
    return;
  }

  const { data: rows, error } = await supabase
    .from("orders")
    .select(`
      id,
      quantity,
      created_at,
      isPaid,
      total_price,
      tour_id,
      tours (
        id,
        price,
        score,
        name,
        offer
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching orders:", error);
    tourListOrders.innerHTML = `<tr><td colspan="5" class="text-center text-red-500">خطا در بارگذاری سفارشات.</td></tr>`;
    return;
  }

  if (!rows || rows.length === 0) {
    tourListOrders.innerHTML = `<tr><td colspan="5" class="text-center">هیچ سفارشی ثبت نشده است.</td></tr>`;
    return;
  }

  function calculateTotalPrice(order) {
    const qty = Number(order.quantity ?? 1);
    
    if (typeof order.total_price === "number" && !Number.isNaN(order.total_price) && order.total_price > 0) {
      return order.total_price;
    } else {
      const basePrice = Number(order.tours?.price ?? 0);
      const offerPct = Number(order.tours?.offer ?? 0);
      const unitPrice = Math.round(basePrice - (basePrice * offerPct / 100));
      return unitPrice * qty;
    }
  }

  let filteredOrders = [...rows];
  console.log("Starting with:", filteredOrders.length, "orders");

  if (statusFilter === "paid") {
    filteredOrders = filteredOrders.filter(order => order.isPaid === true);
    console.log("After PAID filter:", filteredOrders.length);
  } else if (statusFilter === "expectation") {
    filteredOrders = filteredOrders.filter(order => order.isPaid === false);
    console.log("After EXPECTATION filter:", filteredOrders.length);
  }

  if (filterSort === "cheapest") {
    filteredOrders.sort((a, b) => {
      const priceA = calculateTotalPrice(a);
      const priceB = calculateTotalPrice(b);
      return priceA - priceB;
    });
    console.log("✅ Sorted by: cheapest");
  } else if (filterSort === "most_expensive") {
    filteredOrders.sort((a, b) => {
      const priceA = calculateTotalPrice(a);
      const priceB = calculateTotalPrice(b);
      return priceB - priceA;
    });
    console.log("✅ Sorted by: most expensive");
  } else if (filterSort === "score") {
    filteredOrders.sort((a, b) => Number(b.tours?.score ?? 0) - Number(a.tours?.score ?? 0));
    console.log("✅ Sorted by: score");
  }


  tourListOrders.innerHTML = "";
  
  if (filteredOrders.length === 0) {
    tourListOrders.innerHTML = `<tr><td colspan="5" class="text-center">هیچ سفارشی با این فیلترها یافت نشد.</td></tr>`;
    return;
  }

  filteredOrders.forEach((order, idx) => {
    const tourObj = order.tours;
    const tourName = tourObj?.name ?? `تور #${order.tour_id}`;
    
    const displayPrice = calculateTotalPrice(order);

    tourListOrders.insertAdjacentHTML("beforeend", `
      <tr class="child:text-sm child:lg:text-base">
        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${idx + 1}</td>
        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${tourName}</td>
        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${formatPriceInPersian(displayPrice)}</td>
        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${convertScoreToPersian(tourObj?.score ?? 0)}</td>
        <td class="p-1.5 sm:p-2 lg:p-3 text-center">
          ${order.isPaid
            ? `<span class="sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5 sm:py-1 lg:py-1.5 sm:bg-green-200 sm:bg-opacity-40 rounded-xl text-green-500">پرداخت شده</span>`
            : `<span class="sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5 sm:py-1 lg:py-1.5 sm:bg-purple-200 sm:bg-opacity-40 rounded-xl text-primary">انتظار</span>`
          }
        </td>
      </tr>
    `);
  });
};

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