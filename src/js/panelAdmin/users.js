import { manageBars, setMenuItemStyle } from "./funcs/tours"
import { determindFinalSearchValue, getAllUsers } from "./funcs/users"


window.addEventListener("DOMContentLoaded" , () => {
    setMenuItemStyle()
    const searchUserList = document.getElementById("search-user-list")
    getAllUsers()

    searchUserList.addEventListener("input" ,e => {
        determindFinalSearchValue(e.target.value)
    })

    
    
})

manageBars()

