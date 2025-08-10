import { supabase } from "../../../../lib/supabaseClient"
import { formatGregorianToPersianShort, showSwal } from "../../funcs/public"

const getUserComment = async () => {
    const userCommentsWrapper = document.getElementById("user-comments-wrapper")
    const { data: { user }, authError } = await supabase.auth.getUser()
    if (authError || !user) {
        let swalResult = await showSwal("شما ابتدا باید وارد شوید", "error", "باشه")
        if(swalResult.isConfirmed){
            location.href = "/index.html"
            return
        }
        
    }

    let userId = user.id

    const { data: userComment, error: err } = await supabase.from("comments").select("*").eq("user_id", userId)

    userComment.forEach(comment => {
        userCommentsWrapper.insertAdjacentHTML("beforeend", `
                <div class="hover:translate-y-1.5 transition-all hover:border-2 hover:border-primary  border border-gray-400 rounded-[32px] px-6 py-4">
                                        <div class="flex items-center ">
                                            <img class="w-10 h-10 rounded-full" src="/src/images/image/profile-placeholder.jpg" alt="Profile Picture">
                                            <div class="flex flex-col pr-2.5">
                                                <span class="text-[#5264FF]">${comment.name}</span>
                                                <span dir="ltr" class="opacity-50">@${comment.userName}</span>
                                            </div>
                                        </div>
                                        <p class="pt-2 leading-8">${comment.body}</p>
                                        <div class="flex justify-between items-center pt-3.5">
                                            <span class="opacity-50">${formatGregorianToPersianShort(comment.created_at.slice(0, 10))}</span>
                                            <div class="flex items-center gap-x-2.5">
                                                <a href="#">
                                                    <svg class="w-6 h-6 opacity-40">
                                                        <use href="#unlike"></use>
                                                    </svg>
                                                </a>
                                                <a href="#">
                                                    <svg class="w-6 h-6 opacity-40">
                                                        <use href="#like"></use>
                                                    </svg>
                                                </a>
                                            </div>
                                        </div>
                                    </div>
            `)
    })

}

export {
    getUserComment
}