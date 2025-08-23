import { supabase } from "../../../../lib/supabaseClient"
import { formatPriceInPersian, showSwal } from "../../funcs/public"


const commentList = document.getElementById("comment-list")

const getAllComment = async () => {
    const { data: comments, error: err } = await supabase.from("comments").select("*")

    comments.forEach((comment, index) => {
        commentList.insertAdjacentHTML("beforeend", `
                <tr class="child:text-lg ${comment.is_approved ? `bg-lime-500 rounded-xl` : ``}">
                <td class="p-3 text-center">${formatPriceInPersian(index++)}</td>
                <td class="p-3 text-center"><span>${comment.name}</span></td>
                <td class="p-3 text-center">
                    <button data-comment-id="${comment.id}" type="button" class="show-comment text-white bg-primary hover:opacity-70 focus:outline-none focus:ring-4 rounded-full text-lg transition-opacity px-5 py-2.5 text-center">پیام</button>
                </td>
                <td class="p-3 text-center">
                    <button data-comment-id="${comment.id}" type="button" class="confirm-btn text-white bg-green-600 hover:opacity-70 focus:outline-none focus:ring-4 rounded-full text-lg transition-opacity px-5 py-2.5 text-center">تایید</button>
                </td>
                <td class="p-3 text-center">
                   <button data-comment-id="${comment.id}" type="button" class="remove-btn text-white bg-red-500 hover:bg-red-600 transition-colors focus:outline-none focus:ring-4 focus:ring-red-300 rounded-full text-lg px-5 py-2.5 text-center">رد</button>
                </td>
            </tr>
            `)
    })

    const showCommentBtn = document.querySelectorAll(".show-comment")

    showCommentBtn.forEach(comment => {
        comment.addEventListener("click", async e => {
            let commentId = e.target.dataset.commentId
            const { data: comment, error: err } = await supabase.from("comments").select("*").eq("id", commentId)

            await swal.fire({
                title: 'متن پیام',
                icon: 'info', 
                html: `
        <div class="swal-custom-content text-justify leading-8 font-iranBold">
            ${comment[0].body}
        </div>
    `,
                confirmButtonText: 'مشاهده کردم',
                confirmButtonColor: '#5264FF', 
                customClass: {
                    popup: 'swal-custom-popup rounded-[60px]',
                    title: 'swal-custom-title font-hiraBold text-primary',
                    confirmButton: 'swal-custom-button font-iranSemi',
                },
                showClass: {
                    popup: 'animate__animated animate__zoomIn'
                },
                hideClass: {
                    popup: 'animate__animated animate__zoomOut'
                }
            });

        })
    })

    const confirmBtn = document.querySelectorAll(".confirm-btn")

    confirmBtn.forEach(btn => {
        btn.addEventListener("click", async e => {
            let commentId = e.target.dataset.commentId
            const { data } = await supabase.from("comments").update({ is_approved: true }).eq("id", commentId).single()
            let swalResult = await showSwal("با موفقیت دیدگاه کاربر تایید شد", "success", "باشه")
            if (swalResult.isComfirmed) {
                
                await getAllComment()
            }
        })
    })

    const removeBtn = document.querySelectorAll(".remove-btn")


    try {
        removeBtn.forEach(btn => {
            btn.addEventListener("click", async e => {
                let commentId = e.target.dataset.commentId
                const { data, error } = await supabase.from("comments").delete().eq("id", commentId).single()



                if (error) {
                    if (error) {
                        onsole.error("خطا در به‌روزرسانی اطلاعات:", error.message);
                        throw new Error(`خطا در به‌روزرسانی اطلاعات: ${error.message}`);
                    }
                }

                let swalResult = await showSwal("دیدگاه کاربر با موفقیت رد شد. ", "success", "باشه")
                if (swalResult.isConfirmed) {
                    commentList.textContent = ''
                    await getAllComment()
                }
            })
        })
    } catch {
        await showSwal(error.message, "error", "باشه");
    }

}

export {
    getAllComment
}