import { showAllTours } from "./funcs/allTours.js";
import { showAndGetDetailsTour, addOrReserveTour, calculateOverallTotalPrice, allTursFilter, handleBasketClick } from "./funcs/allTours.js";
import { formatPriceInPersian, getUrlParams, manageSearchInputes } from "./funcs/public.js";

let resultSearch = null


window.addOrReserveTour = addOrReserveTour
window.calculateOverallTotalPrice = calculateOverallTotalPrice
window.handleBasketClick = handleBasketClick

window.addEventListener("DOMContentLoaded", async e => {
  const basketelem = document.getElementById("orders");


  if (document.getElementById("all-tours-wrapper")) {
    await showAllTours();
  }
  if (document.getElementById("deatails-wrapper")) {
    await showAndGetDetailsTour();
  }
  if (document.querySelector(".tour-all-filter")) {
    allTursFilter();
  }
  

  const reserveButton = document.getElementById('reserve-tour-button');
  if (reserveButton) {
    reserveButton.addEventListener('click', () => {
      const currentTourId = getUrlParams("id");

      if (currentTourId) {
        addOrReserveTour(currentTourId, true);
      } else {
        console.error("شناسه تور برای رزرو پیدا نشد.");
        alert("خطا: شناسه تور برای رزرو پیدا نشد.");
      }
    });
  }
  await manageSearchInputes()

  basketelem.textContent = formatPriceInPersian(localStorage.getItem("count"))
})

