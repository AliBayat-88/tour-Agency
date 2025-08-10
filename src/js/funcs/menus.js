import { supabase } from "/lib/supabaseClient.js";

const getAllSubMenus = async () => {
    const subMenuWrapper = document.querySelectorAll(".sub-menu-wrapper");
    

    const subMenuWrappersForeign = document.querySelectorAll(".sub-menu-wrappers-foreign");
    
    let { data: tours, error } = await supabase
        .from('tours')
        .select('*');

    if (error) {
        console.error("Error fetching tours for submenus:", error.message);
        return;
    }

    tours.forEach(sub => {
        if (sub.country === "iran") {
            subMenuWrapper.forEach(wrapper => {
                wrapper.insertAdjacentHTML("beforeend", `
                         <li class="transition-colors ease-in">
                    <a href="tourDetails.html?id=${sub.id}" class="flex items-center hover:text-[#4E30FF]">${sub.name.slice(4,)}
                        <svg class="w-6 h-6 pr-1 rotate-90">
                            <use href="#chevron-down"></use>
                        </svg>
                    </a>
                </li>
                    `)
            })
        } else {
            subMenuWrappersForeign.forEach(wrapper => {
                wrapper.insertAdjacentHTML("beforeend", `
                    <li class="transition-colors ease-in">
                        <a href="tourDetails.html?id=${sub.id}" class="flex items-center hover:text-[#4E30FF]">${sub.name.slice(4,)}
                            <svg class="w-6 h-6 pr-1 rotate-90">
                                <use href="#chevron-down"></use>
                            </svg>
                        </a>
                    </li>
                `);
            });
        }
    });
};



export {
    getAllSubMenus
}