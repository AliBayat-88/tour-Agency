import { supabase } from "../../../../lib/supabaseClient"
import { formatPriceInPersian, showSwal } from "../../funcs/public";


const usersList = document.getElementById("users-list")

const getAllUsers = async () => {

    const { data: users, error: err } = await supabase.from("profile").select("*")

    users.forEach((user, index) => {
        usersList.insertAdjacentHTML("beforeend", `
                <tr class="child:text-lg">
                <td class="p-3 text-center">${formatPriceInPersian(index++)}</td>
                <td class="p-3 text-center"><span>${user.name}</span></td>
                <td class="p-3 text-center">${user.email}</td>
                <td class="p-3 text-center">${formatPriceInPersian(user.phoneNumber)}</td>
                <td class="p-3 text-center">${!user.isAdmin ? "کاربر" : "ادمین"}</td>
                <td class="p-3 text-center">
                    <button data-user-id="${user.id}" type="button" class="change-role-btn text-white bg-primary hover:opacity-70 focus:outline-none focus:ring-4 rounded-full text-lg transition-opacity px-5 py-2.5 text-center">تغییر نقش</button>
                </td>
                <td class="p-3 text-center">
                   <button data-user-id="${user.id}" type="button" class="block-btn text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">مسدود</button>
                </td>
                <td class="p-3 text-center">
                   <button data-user-id="${user.id}" type="button" class="remove-btn text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">حذف</button>
                </td>
            </tr>
            `)
    })

    const removeBtn = document.querySelectorAll(".remove-btn")
    removeBtn.forEach(btn => {
        btn.addEventListener("click", e => {
            let userId = e.target.dataset.userId
            removeUser(userId)
        })
    })

    const blockBtn = document.querySelectorAll(".block-btn")
    blockBtn.forEach(btn => {
        btn.addEventListener("click", e => {
            let userId = e.target.dataset.userId
            handleBlockUsers(userId)
        })
    })

    const changeRoleBtn = document.querySelectorAll(".change-role-btn")
    changeRoleBtn.forEach(btn => {
        btn.addEventListener("click", e => {
            e.target.classList.add("bg-red-600")
            let userId = e.target.dataset.userId
            handleAdminUsers(userId)
        })
    })

}

const renderUsers = async (users) => {

    usersList.textContent = '';

    if (users && users.length) {
        users.forEach((user, index) => {
            usersList.insertAdjacentHTML("beforeend", `
                <tr class="isBlock child:text-lg">
                <td class="p-3 text-center">${formatPriceInPersian(index++)}</td>
                <td class="p-3 text-center"><span>${user.name}</span></td>
                <td class="p-3 text-center">${user.email}</td>
                <td class="p-3 text-center">${formatPriceInPersian(user.phoneNumber)}</td>
                <td class="p-3 text-center">${user.isAdmin !== true ? "کاربر" : "ادمین"}</td>
                <td class="p-3 text-center">
                    <button data-user-id="${user.id}" type="button" class="change-role-btn text-white bg-primary hover:opacity-70 focus:outline-none focus:ring-4 rounded-full text-lg transition-opacity px-5 py-2.5 text-center">تغییر نقش</button>
                </td>
                <td class="p-3 text-center">
                   <button data-user-id="${user.id}" type="button" class="block-btn text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">مسدود</button>
                </td>
                <td class="p-3 text-center">
                   <button data-user-id="${user.id}"  type="button" class="remove-btn text-white bg-red-500 hover:bg-red-600 focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">حذف</button>
                </td>
            </tr>
            `)
        })
    } else {
        usersList.insertAdjacentHTML("beforeend", `
                 <tr >
                    <span class = "text-xl inline-flex rounded-xl p-2.5 m-2.5 text-red-600 border-2 border-red-500">کاربری یافت نشد!</span>
                </tr>
            `)
    }
    


    const removeBtn = document.querySelectorAll(".remove-btn")
    removeBtn.forEach(btn => {
        btn.addEventListener("click", e => {
            let userId = e.target.dataset.userId
            removeUser(userId)
        })
    })

    const blockBtn = document.querySelectorAll(".block-btn")
    blockBtn.forEach(btn => {
        btn.addEventListener("click", e => {
            let userId = e.target.dataset.userId
            handleBlockUsers(userId)
        })
    })

    const changeRoleBtn = document.querySelectorAll(".change-role-btn")
    changeRoleBtn.forEach(btn => {
        btn.addEventListener("click", e => {
            e.target.classList.add("bg-red-600")
            let userId = e.target.dataset.userId
            handleAdminUsers(userId)
        })
    })
};

const removeUser = async (userId) => {

    if (!userId) {
        await showSwal("شناسه کاربر معتبر نیست!", "error", "باشه");
        return;
    }

    const { data: user, error } = await supabase
        .from("profile")
        .delete()
        .eq("id", userId)
        .single();

    if (error) {
        console.error("خطا در حذف کاربر:", error.message);
        await showSwal(`خطا در حذف کاربر: ${error.message}`, "error", "باشه");
        return;
    }

    let showResult = await showSwal("کاربر با موفقیت حذف شد", "success", "باشه");

    if (showResult.isConfirmed) {
        usersList.textContent = ''
        await getAllUsers();
    }
}

const determindFinalSearchValue = async (value) => {
    const { data: users, error: err } = await supabase.from("profile").select("*")
    const filteredTours = users.filter(user => user.name.includes(value));
    renderUsers(filteredTours);
};

const handleBlockUsers = async (userId) => {
    const isBlock = document.querySelectorAll(".isBlock")
    try {
        if (!userId) {
            await showSwal("شناسه کاربر معتبر نیست!", "error", "باشه");
            return;
        }

        const { data } = await supabase.from("profile").select("*").eq("id", userId)
        if (!data[0].is_blocked) {
            const { error } = await supabase
                .from("profile")
                .update({ is_blocked: true })
                .eq("id", userId)
                .single();

            if (error) {
                console.error("خطا در مسدود کردن کاربر:", error.message);
                throw new Error(`خطا در مسدود کردن کاربر: ${error.message}`);
            }
            let swalResult = await showSwal("کاربر با موفقیت مسدود شد", "success", "باشه");
         

        } else {
            const { error } = await supabase
                .from("profile")
                .update({ is_blocked: false })
                .eq("id", userId)
                .single();
                if (error) {
                console.error("خطا در مسدود کردن کاربر:", error.message);
                throw new Error(`خطا در مسدود کردن کاربر: ${error.message}`);
            }
            await showSwal("کاربر با موفقیت از مسدودیت در آمد", "success", "باشه");
        }





        

        usersList.textContent = '';
        await getAllUsers();

    } catch (error) {
        await showSwal(error.message, "error", "باشه");
    }
}

const handleAdminUsers = async (userId) => {
    try {
        if (!userId) {
            await showSwal("شناسه کاربر معتبر نیست!", "error", "باشه");
            return;
        }

        const { data } = await supabase.from("profile").select("*").eq("id", userId)
        if (!data[0].isAdmin) {
            const { error } = await supabase
                .from("profile")
                .update({ isAdmin: true })
                .eq("id", userId)
                .single();

            if (error) {
                console.error("خطا در مسدود کردن کاربر:", error.message);
                throw new Error(`خطا در مسدود کردن کاربر: ${error.message}`);
            }
        } else {
            const { error } = await supabase
                .from("profile")
                .update({ isAdmin: false })
                .eq("id", userId)
                .single();
                if (error) {
                console.error("خطا در مسدود کردن کاربر:", error.message);
                throw new Error(`خطا در مسدود کردن کاربر: ${error.message}`);
            }
        }





        await showSwal("کاربر با موفقیت تغییر نقش پیدا کرد", "success", "باشه");

        usersList.textContent = '';
        await getAllUsers();

    } catch (error) {
        await showSwal(error.message, "error", "باشه");
    }
}

export {
    getAllUsers, determindFinalSearchValue, removeUser
}