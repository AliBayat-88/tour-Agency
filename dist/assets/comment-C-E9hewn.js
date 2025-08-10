import{a,s as l,b as n}from"./public-iSzLbUbl.js";import{g as d}from"./orders-DJaCkc_u.js";const c=async()=>{const r=document.getElementById("user-comments-wrapper"),{data:{user:s},authError:t}=await a.auth.getUser();if((t||!s)&&(await l("شما ابتدا باید وارد شوید","error","باشه")).isConfirmed){location.href="/index.html";return}let i=s.id;const{data:o,error:p}=await a.from("comments").select("*").eq("user_id",i);o.forEach(e=>{r.insertAdjacentHTML("beforeend",`
                <div class="hover:translate-y-1.5 transition-all hover:border-2 hover:border-primary  border border-gray-400 rounded-[32px] px-6 py-4">
                                        <div class="flex items-center ">
                                            <img class="w-10 h-10 rounded-full" src="/images/image/profile-placeholder.jpg" alt="Profile Picture">
                                            <div class="flex flex-col pr-2.5">
                                                <span class="text-[#5264FF]">${e.name}</span>
                                                <span dir="ltr" class="opacity-50">@${e.userName}</span>
                                            </div>
                                        </div>
                                        <p class="pt-2 leading-8">${e.body}</p>
                                        <div class="flex justify-between items-center pt-3.5">
                                            <span class="opacity-50">${n(e.created_at.slice(0,10))}</span>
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
            `)})};window.addEventListener("DOMContentLoaded",()=>{c(),d()});
