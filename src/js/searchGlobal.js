import { searchGlobalTours,handleBasketClick } from "./funcs/searchGlobal.js";
import { formatPriceInPersian, manageSearchInputes } from "./funcs/public.js";

window.handleBasketClick = handleBasketClick


window.addEventListener("DOMContentLoaded", () => {
    const basketelem = document.getElementById("orders");
    
    manageSearchInputes()
    searchGlobalTours()
    
    basketelem.textContent = formatPriceInPersian(localStorage.getItem("count"))
    


})