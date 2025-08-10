import { showAndGetDetailsTour } from "./funcs/allTours.js";
import { getAllSubMenus } from "./funcs/menus.js";

window.addEventListener("DOMContentLoaded" , () => {
    getAllSubMenus()
    showAndGetDetailsTour()
})