function toPersianDigits(number) {
    const persianDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
    return String(number).replace(/\d/g, digit => persianDigits[parseInt(digit)]);
}

function convertNumberToPersianWithComma(number) {
    const formattedNumberEnglish = number.toLocaleString('en-US'); 

    return toPersianDigits(formattedNumberEnglish);
}

function convertScoreToPersian(score, minFractionDigits = 1, maxFractionDigits = 1) {
    const formattedScoreEnglish = score.toFixed(maxFractionDigits); 

    return toPersianDigits(formattedScoreEnglish);
}

function formatPriceInPersian(price) {
    return `${convertNumberToPersianWithComma(price)} `;
}


const getUrlParams = key => {
    const urlParasms = new URLSearchParams(window.location.search)

    return urlParasms.get(key);
}

const showSwal = (title, icon, buttonText) => {
    return Swal.fire({ 
        title: title,
        icon: icon, 
        confirmButtonText: buttonText,
    });
};

function formatGregorianToPersianShort(gregorianDateString) {
    const date = new Date(gregorianDateString);

    const options = {
        year: 'numeric',
        month: '2-digit', 
        day: '2-digit'   
    };
    return date.toLocaleDateString('fa-IR', options);
}

const manageSearchInputes = async () => {
    const searchInputMobile = document.querySelector(".nav-menu .search")
    const searchBtn = document.getElementById("search-btn")
    const desktopInput = document.getElementById("desktop-input")
    if (searchBtn && desktopInput) {
        searchBtn.addEventListener("click", () => {
            const resultSearch = desktopInput.value.trim();
            if (resultSearch) {
                location.href = `/searchGlobal.html?resultSearch=${resultSearch}`;
                desktopInput.value = '';
            }
        });
    }
    
    if (desktopInput) {
        desktopInput.addEventListener("keyup", e => {
            if (e.key === "Enter") {
                const resultSearch = desktopInput.value.trim();
                if (resultSearch) {
                    location.href = `/searchGlobal.html?resultSearch=${resultSearch}`;
                    desktopInput.value = '';
                }
            }
        });
    }

    if (searchInputMobile) {
        searchInputMobile.addEventListener("keyup", e => {
            if (e.key === "Enter") {
                const resultSearch = searchInputMobile.value.trim();
                if (resultSearch) {
                    location.href = `/searchGlobal.html?resultSearch=${resultSearch}`;
                    searchInputMobile.value = '';
                }
            }
        });
    }
}



export {
    toPersianDigits, convertNumberToPersianWithComma, convertScoreToPersian, formatPriceInPersian, getUrlParams, showSwal, formatGregorianToPersianShort, manageSearchInputes
}

