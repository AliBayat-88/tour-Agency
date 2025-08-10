import {editUserInfo, getUserInfo } from "./funcs/editUserInfo.js";


window.addEventListener("DOMContentLoaded" , () => {
    getUserInfo()
    const createNewUserInfo = document.getElementById("create-new-user-info")
   

    createNewUserInfo.addEventListener("click" , e => {
        e.preventDefault()
        editUserInfo()
    })

     
    
})

