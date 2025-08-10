import { getAllComment } from "./funcs/comment"
import { manageBars, setMenuItemStyle } from "./funcs/tours"

window.addEventListener("DOMContentLoaded" , () => {
    getAllComment()
    setMenuItemStyle()
})

manageBars()

