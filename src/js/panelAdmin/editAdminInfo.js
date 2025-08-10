import { getAdminInfo, updateAdminInfo } from "./funcs/editAdminInfo"
import { manageBars, setMenuItemStyle } from "./funcs/tours"

window.addEventListener("DOMContentLoaded", () => {
    const updateBtn = document.getElementById("update-btn")
    getAdminInfo()

    updateBtn.addEventListener("click", e => {
        e.preventDefault()
        updateAdminInfo()
    })

    setMenuItemStyle()
}) 

manageBars()
