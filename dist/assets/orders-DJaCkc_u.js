import{a as o,f as d,c as m,s as u}from"./public-iSzLbUbl.js";const p=document.getElementById("tour-list-orders"),x=()=>(localStorage.removeItem("sb-thxzgloofewcbsmkfjsy-auth-token"),!0),f=async()=>{const s=document.querySelectorAll(".userName"),c=document.querySelectorAll(".phone-number"),{data:{user:l},error:a}=await o.auth.getUser(),{data:r,error:i}=await o.from("profile").select("*").eq("id",l.id).single();s.forEach(e=>{e.textContent=r.name}),c.forEach(e=>{e.textContent=r.phoneNumber})},h=async()=>{const{data:{user:s}}=await o.auth.getUser(),{data:c,error:l}=await o.from("orders").select(`
    id,
    quantity,
    created_at,
    isPaid,
    tours (
        id,
        price,
        score,
        name,
        offer
    )
`).eq("user_id",s.id);c.forEach((a,r)=>{const i=a.tours.price,e=Number(a.tours.offer),t=e>0?i-i*e/100:i;p.insertAdjacentHTML("beforeend",`
        <tr class="child:text-sm child:lg:text-base">
            <td class="p-1.5 sm:p-2 lg:p-3 text-center">${d(r++)}</td>
            <td class="p-1.5 sm:p-2 lg:p-3 text-center">${a.tours.name.slice(4)}</td>
            <td class="p-1.5 sm:p-2 lg:p-3 text-center">${d(t)}</td>
            <td class="p-1.5 sm:p-2 lg:p-3 text-center">${m(a.tours.score)}</td>
            <td class="p-1.5 sm:p-2 lg:p-3 text-center">
            ${a.isPaid===!1?`
                <span class=" sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5  sm:py-1 lg:py-1.5 sm:bg-purple-200 sm:bg-opacity-40 rounded-xl text-primary">انتظار</span>
                `:`
                    <span class=" sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5  sm:py-1 lg:py-1.5 sm:bg-green-200 sm:bg-opacity-40 rounded-xl text-green-500">پرداخت شده</span>
                `}
            </td>
        </tr>
    `)})},y=async(s,c)=>{const{data:{user:l},error:a}=await o.auth.getUser(),{data:r,error:i}=await o.from("orders").select(`
            id,           
            quantity,    
            created_at,  
            isPaid, 
            tours (       
                id,      
                price,    
                score ,
                name    
            )
        `).eq("user_id",l.id);let e=[...r];s==="cheapest"?e.sort((t,n)=>t.tours.price-n.tours.price):s==="most expensive"?e.sort((t,n)=>n.tours.price-t.tours.price):s==="score"?e.sort((t,n)=>n.tours.score-t.tours.score):e=e,s==="paid"?e=e.filter(t=>t.isPaid===!0):s==="expectation"?e=e.filter(t=>t.isPaid===!1):e=e,p.textContent="",e.forEach((t,n)=>{p.insertAdjacentHTML("beforeend",`
                <tr class="child:text-sm child:lg:text-base">
                        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${d(n++)}</td>
                        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${t.tours.name.slice(4)}</td>
                        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${d(t.tours.price)}</td>
                        <td class="p-1.5 sm:p-2 lg:p-3 text-center">${m(t.tours.score)}</td>
                        <td class="p-1.5 sm:p-2 lg:p-3 text-center">
                        ${t.isPaid?`
                                <span class=" sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5  sm:py-1 lg:py-1.5 sm:bg-green-200 sm:bg-opacity-40 rounded-xl text-green-500">پرداخت شده</span>
                            `:`
                              <span class=" sm:px-2 text-xs sm:text-sm lg:text-base lg:px-3.5  sm:py-1 lg:py-1.5 sm:bg-purple-200 sm:bg-opacity-40 rounded-xl text-primary">انتظار</span>
                            `}
                      
                        </td>
                    </tr>
            `)})},b=async()=>{const{data:{user:s},error:c}=await o.auth.getUser();if(c||!s){console.error("Error getting user or user not logged in:",c?.message||"User not found."),u("شما وارد حساب کاربری نشده‌اید.","error","باشه");return}const l=s.id,{data:a,error:r}=await o.from("orders").delete().eq("user_id",l);if(r){console.error("Error deleting user orders:",r.message),u("خطا در حذف سفارش‌ها: "+r.message,"error","باشه");return}(await u("سفارش‌های شما با موفقیت حذف گردید","success","باشه")).isConfirmed&&(p.textContent="",localStorage.removeItem("count"),localStorage.setItem("count",0),location.href="/index.html")};export{h as a,y as f,f as g,x as l,b as r};
