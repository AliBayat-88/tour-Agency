import { getAndShowPupularTours, getAllComments, closeOrOpenComments, getAndShowMostSellTours, mostSellTursFilter, handleBasketClick, submitUserComment, scrollToCommentSection, filterMenu, getAllSubMenuFilter } from "./funcs/index.js";
import { checkUserStatus } from "./funcs/login.js";
import { formatPriceInPersian, manageSearchInputes } from "./funcs/public.js";

window.handleBasketClick = handleBasketClick

let resultSearch = null

window.addEventListener("DOMContentLoaded", async () => {
  filterMenu()
  getAllSubMenuFilter()
  checkUserStatus()
  const registerBtn = document.getElementById("register-btn")
  const basketelem = document.getElementById("orders");

  await Promise.all([getAndShowPupularTours(),
  getAllComments(),
  getAndShowMostSellTours()])

  closeOrOpenComments()
  mostSellTursFilter()
  basketelem.textContent = formatPriceInPersian(localStorage.getItem("count"))


  manageSearchInputes()
  scrollToCommentSection()
    

})

window.handleCommentSubmit = async () => {
    await submitUserComment()
}












