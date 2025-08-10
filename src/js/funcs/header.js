import { getAllSubMenus } from "./menus.js";

window.addEventListener("DOMContentLoaded", () => {

  getAllSubMenus()

  const navMenu = document.querySelector(".nav-menu");
  const navOpenBtn = document.querySelector(".nav-open-btn");
  const navCloseBtn = document.querySelector(".nav-close-btn");

  if (navOpenBtn && navCloseBtn) {
    navOpenBtn.addEventListener("click", () => {
      navMenu.classList.remove('-right-[485px]');
      navMenu.classList.add('right-0');
    });

    navCloseBtn.addEventListener("click", () => {
      navMenu.classList.add('-right-[485px]');
      navMenu.classList.remove('right-0');
    });
  }
  document.querySelectorAll(".menu-open").forEach(button => {
    button.addEventListener("click", () => {
      const parentLi = button.closest("li");
      const submenu = parentLi.querySelector(".submenu");
      if (submenu) {
        submenu.classList.toggle("hidden");
        const icon = button.querySelector('svg');
        if (icon) {
          icon.classList.toggle('rotate-180');
        }
      }
    });
  });

  



});