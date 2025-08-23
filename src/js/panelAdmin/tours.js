import { addTour, alternativeAdminInfo, determindFinalSearchValue, editTour, getAllTours, identifyUserRole, manageBars,  } from "./funcs/tours.js"

window.editTour = editTour

window.addEventListener("DOMContentLoaded" , () => {
    identifyUserRole()
    const addTourBtn = document.getElementById("add-tour-btn")
    const searchTourList = document.getElementById("search-tour-list")

    alternativeAdminInfo()
    addTourBtn.addEventListener("click" , e => {
        e.preventDefault()
        addTour()
    })
    

    getAllTours()

    searchTourList.addEventListener("input" , e => {
        determindFinalSearchValue(e.target.value)
    })
    setMenuItemStyle()

    
    
})

manageBars()

