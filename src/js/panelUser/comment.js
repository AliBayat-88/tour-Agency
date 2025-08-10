import { getUserComment } from "./funcs/comment.js";
import { getUserData } from "./funcs/orders.js";

window.addEventListener("DOMContentLoaded" , () => {
    getUserComment()
    getUserData()
})