import { getAndShowPupularTours, getAllComments, closeOrOpenComments, getAndShowMostSellTours, mostSellTursFilter, handleBasketClick, submitUserComment, scrollToCommentSection } from "./funcs/index.js";
import { checkUserStatus } from "./funcs/login.js";
import { formatPriceInPersian, manageSearchInputes } from "./funcs/public.js";

window.handleBasketClick = handleBasketClick

let resultSearch = null

window.addEventListener("DOMContentLoaded", async () => {
  checkUserStatus()
  const registerBtn = document.getElementById("register-btn")
  const basketelem = document.getElementById("orders");
  const sendCommentBtn = document.getElementById("send-comment-btn")
  const commentForm = document.querySelector('form') // اگر فرم داری

  await Promise.all([getAndShowPupularTours(),
  getAllComments(),
  getAndShowMostSellTours()])

  closeOrOpenComments()
  mostSellTursFilter()
  basketelem.textContent = formatPriceInPersian(localStorage.getItem("count"))

  // فیکس اصلی - هر دو event رو handle کن
  if (sendCommentBtn) {
    // جلوگیری از submit شدن فرم
    sendCommentBtn.addEventListener("click", async (e) => {
      e.preventDefault()
      e.stopPropagation()
      console.log("Button clicked - preventing default") // برای debug
      await submitUserComment()
    })
  }

  // اگر فرم داری، اینم اضافه کن
  if (commentForm) {
    commentForm.addEventListener("submit", (e) => {
      e.preventDefault()
      e.stopPropagation()
      console.log("Form submit prevented") // برای debug
      return false
    })
  }

  manageSearchInputes()
  scrollToCommentSection()


})

submitUserComment()


//////////////////////////////////////












