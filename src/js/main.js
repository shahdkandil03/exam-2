
// ELEMENTS
const countries = document.getElementById("global-country");
const cities = document.getElementById("global-city");

const exploreBtn = document.getElementById("global-search-btn");
const clearBtn = document.getElementById("clear-selection-btn");

const destination = document.getElementById("selected-destination");
const countryName = document.getElementById("selected-country-name");
const cityName = document.getElementById("selected-city-name");
const flag = document.getElementById("selected-country-flag");

const infoBox = document.getElementById("dashboard-country-info");


const placeholder = document.getElementById("country-placeholder");

const holidaysContainer = document.getElementById("holidays-content");
const holidaysContent = document.getElementById("holidays-content");
const navItems = document.querySelectorAll(".nav-item");
const views = document.querySelectorAll(".view");
const weatherContent = document.getElementById("weather-content");


const longWeekendContent = document.getElementById("lw-content");


const sunLocation = document.querySelector(".sun-location h2");
const sunDate = document.querySelector(".sun-date-display .date");
const sunDay = document.querySelector(".sun-date-display .day");

const sunCards = document.querySelectorAll(".sun-time-card");

// VARIABLES
let selectedCountry = "";
let selectedCode = "";
let selectedCity = "";
let flagURL = "";

let holidaysData = [];

// إجبار صندوق المدن على حمل Select City فور فتح الموقع وقبل أي اختيار
if (cities) {
    cities.innerHTML = `<option value="">Select City</option>`;
}

// ===========================
// LOAD COUNTRIES
// ===========================
let allCountries = [];
let countryChoice;
async function loadCountries() {
    try {
        const response = await fetch(
            "https://date.nager.at/api/v3/AvailableCountries"
        );

        allCountries = await response.json();
        allCountries.sort((a, b) => a.name.localeCompare(b.name));
        countries.innerHTML = "";
        allCountries.forEach(country => {
            countries.innerHTML += `
                <option
                    value="${country.countryCode}"
                    data-country="${country.name}">
                    ${country.name}
                </option>
            `;
        });
        if (countryChoice) {
            countryChoice.destroy();
        }
        countryChoice = new Choices(countries, {
            searchEnabled: true,
            shouldSort: false,
            itemSelectText: "",
            searchPlaceholderValue: "Search country...",
            placeholder: true,
            placeholderValue: "Select Country"
        });
    }
    catch (error) {
        console.log(error);
    }
}
loadCountries();
function showDefaultInfo() {

    placeholder.innerHTML = `
        <div class="empty-icon">
            <i class="fa-solid fa-earth-africa"></i>
        </div>
        <p>Select a country to view country information.</p>
    `;

}
showDefaultInfo();

function showFailedInfo() {
    const placeholder = document.getElementById("country-placeholder");
    placeholder.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon">
               <i class="fa-solid fa-triangle-exclamation"></i>
            </div>
        
            <p>
             Failed to load country information
            </p>
        </div>
    `;
}

/////////////////// COUNTRY CHANGE
if (countries) {
countries.addEventListener("change", function () {

    selectedCode = countries.value;

    if (!selectedCode) return;

    const selectedOption = countries.options[countries.selectedIndex];

    selectedCountry = selectedOption.dataset.country;

    flagURL = `https://flagcdn.com/w80/${selectedCode.toLowerCase()}.png`;

    if (destination)
        destination.style.display = "flex";

    if (flag)
        flag.src = flagURL;

    if (countryName)
        countryName.textContent = selectedCountry;

    if (cityName)
        cityName.textContent = "";

    if (cities)
        cities.innerHTML = `<option value="">Select City</option>`;

    loadCities(selectedCountry);

});
}
async function loadCities(country) {
    try {
        const response = await fetch("https://countriesnow.space/api/v0.1/countries/cities", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ country: country })
        });
        const result = await response.json();

        if (cities) cities.innerHTML = `<option value="">Select City</option>`;

        if (result.data && result.data.length > 0) {
            result.data.forEach(city => {
                cities.innerHTML += `<option value="${city}">${city}</option>`;
            });
        } else {
            if (cities) cities.innerHTML = `<option value="">No city data available</option>`;
        }
    } catch (error) {
        console.log("Error loading cities:", error);
    }
}

// CITY CHANGE
if (cities) {
    cities.addEventListener("change", function () {
        selectedCity = this.value;
        if (selectedCity != "" && cityName) {
            cityName.textContent = "• " + selectedCity;
        } else if (cityName) {
            cityName.textContent = "";
        }
    });
}

// =================================================================
// EXPLORE BUTTON (تمت إضافة استدعاء الرسالة الخضراء هنا)
// =====================================================
if (exploreBtn) {
    exploreBtn.addEventListener("click", async function (e) {
        e.preventDefault(); // يمنع الـ Form من عمل ريفريش
        
        if (selectedCountry == "") {
            Swal.fire({
icon:"warning",
title:"Select Country"
})
            return;
        }
        // تشغيل الرسالة الخضراء فور الضغط على الزرار بنجاح واختيار الدولة
        showSuccessMessage();
        showFailedInfo();
        getHolidays(selectedCode)
.then(()=>{
    generateLongWeekends();
});
     getWeather(selectedCity);
    });
}

// SUCCESS ALERT MESSAGE
function showSuccessMessage() {
    const msg = document.createElement("div");
    msg.className = "success-alert";
    msg.innerHTML = `
        <i class="fa-solid fa-circle-check"></i>
        <span>Exploring ${selectedCountry}!</span>
    `;
    document.body.appendChild(msg);
    
    setTimeout(function() {
        msg.remove();
    }, 3000);
}


////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
async function getHolidays(countryCode) {

    try {
        const response = await fetch(
            `https://date.nager.at/api/v3/PublicHolidays/2026/${countryCode}`
        );
        const data = await response.json();
        holidaysData = data;
       
        showHolidays(data);
    }
    catch (error) {
        holidaysContainer.innerHTML = `
            <p class="text-center">Failed to load holidays.</p>
        `;
    }
}

function showHolidays(data) {
console.log("عدد الإجازات:", data.length);
console.log(holidaysContent);
    holidaysContent.innerHTML = "";

    data.forEach(holiday => {

        const date = new Date(holiday.date);

        const day = date.getDate();

        const month = date.toLocaleString("en-US", {
            month: "short"
        });

        const weekDay = date.toLocaleString("en-US", {
            weekday: "long"
        });

        holidaysContent.innerHTML += `
        <div class="holiday-card">

            <div class="holiday-card-header">

                <div class="holiday-date-box">
                    <span class="day">${day}</span>
                    <span class="month">${month}</span>
                </div>

                <button
                    class="holiday-action-btn"
                    data-name="${holiday.name}"
                    data-date="${holiday.date}">
                    <i class="fa-regular fa-heart"></i>
                </button>

            </div>

            <h3>${holiday.name}</h3>

            <p>${holiday.localName}</p>

            <div class="holiday-card-footer">
                <span>
                    <i class="fa-regular fa-calendar"></i>
                    ${weekDay}
                </span>

                <span>Public</span>
            </div>

        </div>
        `;

    });
   console.log("عدد الكروت:", document.querySelectorAll(".holiday-card").length);
  
    document.querySelectorAll(".holiday-action-btn").forEach(btn => {

        btn.addEventListener("click", function () {

            saveHoliday(
                this.dataset.name,
                this.dataset.date
            );

        });

    }

);
activateSaveButtons();////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
}
function saveHoliday(name, date) {

    let holidays =
        JSON.parse(localStorage.getItem("favoriteHolidays")) || [];
    holidays.push({
        name,
        date
    });

    localStorage.setItem(
        "favoriteHolidays",
        JSON.stringify(holidays)
    );

}

navItems.forEach(item => {

    item.addEventListener("click", function (e) {
        e.preventDefault();
        const viewName = this.dataset.view;
        navItems.forEach(link => {
            link.classList.remove("active");
        });
        this.classList.add("active");
        views.forEach(view => {
            view.classList.remove("active");
        });
        const targetView =
        document.getElementById(viewName + "-view");
        if (targetView) {
            targetView.classList.add("active");
        }
        // تحميل My Plans عند فتح الصفحة
        if(viewName === "my-plans"){
            displaySavedPlans();
        }
    });

});
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

async function getCoordinates(city) {
    try {
        const response = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
        );
        const data = await response.json();
        if (!data.results) {
            throw new Error("City not found");
        }
        return {
            lat: data.results[0].latitude,
            lon: data.results[0].longitude
        };

    } catch(error) {
        console.log("Location error:", error);
    }

}
async function getWeather(city) {
    try {
        const location = await getCoordinates(city);
        const response = await fetch(
            `https://api.open-meteo.com/v1/forecast?
latitude=${location.lat}
&longitude=${location.lon}
&current_weather=true
&hourly=temperature_2m
&daily=weathercode,temperature_2m_max,temperature_2m_min
&timezone=auto`
        );


        const data = await response.json();


        showWeather(data, city);


    } catch(error) {

        console.log("Weather error:", error);

    }

}
function showWeather(data, city) {

    const temp =
    document.querySelector(".temp-value");

    const condition =
    document.querySelector(".weather-condition");

    const feels =
    document.querySelector(".weather-feels");

    const location =
    document.querySelector(".weather-location span:nth-child(2)");
    if(temp)
        temp.textContent =
        Math.round(data.current_weather.temperature);
    if(location)
        location.textContent = city;
    if(condition)
        condition.textContent =
        getWeatherDescription(
            data.current_weather.weathercode
        );
    if(feels)
        feels.textContent =
        `Wind ${data.current_weather.windspeed} km/h`;
}
function getWeatherDescription(code){

    const weather = {
        0:"Clear sky",
        1:"Mainly clear",
        2:"Partly cloudy",
        3:"Cloudy",
        45:"Fog",
        61:"Rain",
        80:"Rain showers",
        95:"Thunderstorm"

    };

    return weather[code] || "Unknown";

}
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
function generateLongWeekends(){

    if(!holidaysData.length){
        return;
    }
    longWeekendContent.innerHTML = "";
    holidaysData.forEach(holiday => {
        const holidayDate = new Date(holiday.date);
        const day = holidayDate.getDay();
        let startDate;
        let endDate;
        if(day === 5){

            startDate = new Date(holidayDate);
            startDate.setDate(startDate.getDate() - 1);
            endDate = new Date(holidayDate);
            endDate.setDate(endDate.getDate() + 2);

        }

        else if(day === 1){

            startDate = new Date(holidayDate);
            startDate.setDate(startDate.getDate() - 2);

            endDate = new Date(holidayDate);
            endDate.setDate(endDate.getDate() + 1);

        }
        else{
            return;
        }
        createLongWeekendCard(
            holiday.name,
            startDate,
            endDate
        );
    });
}
longWeekendContent.style.display = "flex";
longWeekendContent.style.flexDirection = "column";

function createLongWeekendCard(name, start, end) {

    const options = {
        month: "short",
        day: "numeric"
    };

    const startText = start.toLocaleDateString("en-US", options);
    const endText = end.toLocaleDateString("en-US", options);


    longWeekendContent.innerHTML += `

    <div class="lw-card">

        <div class="lw-card-header">

            <span class="lw-badge">
                <i class="fa-solid fa-calendar-days"></i>
                4 Days
            </span>

            <button class="holiday-action-btn">
                <i class="fa-regular fa-heart"></i>
            </button>
        </div
        <h3>${name}</h3>
        <div class="lw-dates">
            <i class="fa-regular fa-calendar"></i>
            ${startText} - ${endText}
        </div>
        <div class="lw-info-box success">

            <i class="fa-solid fa-check-circle"></i>
            No extra days off needed!
        </div>

        <div class="lw-days-visual">

            <div class="lw-day">
                <span class="name">
                    ${start.toLocaleDateString("en-US",{weekday:"short"})}
                </span>
                <span class="num">
                    ${start.getDate()}
                </span>
            </div>
            <div class="lw-day weekend">
                <span class="name">
                    ${new Date(start.getTime()+86400000)
                    .toLocaleDateString("en-US",{weekday:"short"})}
                </span>
                <span class="num">
                    ${new Date(start.getTime()+86400000).getDate()}
                </span>
            </div>
            <div class="lw-day weekend">
                <span class="name">
                    ${new Date(end.getTime()-86400000)
                    .toLocaleDateString("en-US",{weekday:"short"})}
                </span>
                <span class="num">
                    ${new Date(end.getTime()-86400000).getDate()}
                </span>
            </div>
            <div class="lw-day">
                <span class="name">
                    ${end.toLocaleDateString("en-US",{weekday:"short"})}
                </span>
                <span class="num">
                    ${end.getDate()}
                </span>
            </div>
        </div>
    </div>

    `;
}
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
// SUN TIMES

// Get coordinates from city
async function getCityCoordinates(country, city){
    try{
        const response = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
        );

        const data = await response.json();
        if(!data.results){
            throw new Error("City not found");
        }
        return {
            lat:data.results[0].latitude,
            lon:data.results[0].longitude
        };
    }catch(error){
        console.log("Coordinates Error:",error);
        Swal.fire({
            icon:"error",
            title:"Cannot find city location"
        });
    }
}
// Get Sun Data
async function getSunTimes(){
    if(!selectedCity || !selectedCountry){
        return;
    }
    try{
        const location = await getCityCoordinates(
    selectedCountry,
    selectedCity
        );
        if(!location) return;
        const response = await fetch(
            `https://api.sunrise-sunset.org/json?lat=${location.lat}&lng=${location.lon}&formatted=0`
        );
        const data = await response.json();
        const result = data.results;
        updateSunTimes(result);
    }catch(error){
        console.log("Sun API Error:",error);
    }
}

// Format Time
function formatSunTime(time){
    const date = new Date(time);
    return date.toLocaleTimeString(
        "en-US",
        {
            hour:"2-digit",
            minute:"2-digit"
        }
    );
}
function updateSunTimes(data){
    const sunrise = formatSunTime(data.sunrise);
    const sunset = formatSunTime(data.sunset);
    const dawn = formatSunTime(data.civil_twilight_begin);
    const dusk = formatSunTime(data.civil_twilight_end);
    const noon = formatSunTime(data.solar_noon);

    if(sunLocation){
        sunLocation.innerHTML =
        `<i class="fa-solid fa-location-dot"></i>
        ${selectedCity}`;
    }
    if(sunDate){
        let today = new Date();
        sunDate.textContent =
        today.toLocaleDateString(
            "en-US",
            {
                month:"long",
                day:"numeric",
                year:"numeric"
            }
        );

    }
    if(sunDay){

        sunDay.textContent =
        new Date().toLocaleDateString(
            "en-US",
            {
                weekday:"long"
            }
        );

    }
    if(sunCards.length >= 6){

        sunCards[0]
        .querySelector(".time")
        .textContent = dawn;
        sunCards[1]
        .querySelector(".time")
        .textContent = sunrise;
        sunCards[2]
        .querySelector(".time")
        .textContent = noon;
        sunCards[3]
        .querySelector(".time")
        .textContent = sunset;
        sunCards[4]
        .querySelector(".time")
        .textContent = dusk;
        // Day length
        let sunriseDate = new Date(data.sunrise);
        let sunsetDate = new Date(data.sunset);
        let diff =
        sunsetDate - sunriseDate;
        let hours =
        Math.floor(diff / 3600000);
        let minutes =
        Math.floor(
            (diff % 3600000)/60000
        );
        sunCards[5]
        .querySelector(".time")
        .textContent =
        `${hours}h ${minutes}m`;
    }
}

// Run after Explore button

if(exploreBtn){

    exploreBtn.addEventListener(
        "click",
        ()=>{
            setTimeout(()=>{
                getSunTimes();
            },500);
        }
    );

}
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

// ===========================
// SAVE PLANS SYSTEM
// ===========================
let savedPlans = JSON.parse(localStorage.getItem("savedPlans")) || [];
// Update My Plans counter
function updatePlansCount(){
    const count = document.getElementById("stat-saved");
    if(count){
        count.textContent = savedPlans.length;
    }
}
// Save item
function savePlan(card, type){
    let title = card.querySelector("h3")?.textContent || "Unknown";
    let description = card.querySelector("p")?.textContent || "";
    // check duplicate
    let exists = savedPlans.some(
        item => item.title === title
    );
    if(exists){
        savedPlans = savedPlans.filter(
            item => item.title !== title
        );

        localStorage.setItem(
            "savedPlans",
            JSON.stringify(savedPlans)
        );
        return false;
    }
    savedPlans.push({
        title:title,
        description:description,
        type:type,
        date:new Date().toLocaleDateString()
    });
    localStorage.setItem(
        "savedPlans",
        JSON.stringify(savedPlans)
    );
    return true;
}
// Activate hearts
function activateSaveButtons(){
    const buttons =
    document.querySelectorAll(
        ".holiday-action-btn, .event-card-save, .btn-event"
    );
    buttons.forEach(btn=>{
        btn.addEventListener(
            "click",
            function(e){
                e.preventDefault();
                let card =
                this.closest(
                    ".holiday-card, .event-card, .lw-card"
                );
                if(!card) return;
                let type="holiday";
                if(card.classList.contains("event-card"))
                    type="event";
                if(card.classList.contains("lw-card"))
                    type="longweekend";
                let saved =
                savePlan(card,type);
                let icon =
                this.querySelector("i");
                if(saved){
                    this.classList.add("saved");
                    if(icon){
                        icon.classList.remove(
                            "fa-regular"
                        );
                        icon.classList.add(
                            "fa-solid"
                        );
                    }
                }
                else{
                    this.classList.remove("saved");
                    if(icon){
                        icon.classList.remove(
                            "fa-solid"
                        );
                        icon.classList.add(
                            "fa-regular"
                        );
                    }  }
                updatePlansCount();
            } ); });
}
activateSaveButtons();
updatePlansCount();
// ===========================
// DISPLAY MY PLANS
// ===========================
function displaySavedPlans(){
    const container =
    document.getElementById("plans-content");
    if(!container) return;
    if(savedPlans.length === 0){
      return;
    }
  container.innerHTML="";
    savedPlans.forEach(plan=>{
        container.innerHTML += `
        <div class="plan-card">
            <h3>
                ${plan.title}
            </h3>
            <p>
                ${plan.description}
            </p>
            <span>
                ${plan.type}
            </span>
            <small>
                Saved: ${plan.date}
            </small>
        </div>
        `;
    });
}
displaySavedPlans();

////////////////////////////////////////////////////////////////
// CLEAR ALL SAVED PLANS
const clearAllBtn = document.getElementById("clear-all-plans-btn");
if(clearAllBtn){
    clearAllBtn.addEventListener("click", function(){
        if(savedPlans.length === 0){

            Swal.fire({
                icon:"info",
                title:"No saved plans",
                text:"Your plans list is already empty"
            });
            return;
        }
        Swal.fire({
            title:"Clear all plans?",
            text:"All saved items will be removed",
            icon:"warning",
            showCancelButton:true,
            confirmButtonText:"Yes, clear all",
            cancelButtonText:"Cancel"
        }).then((result)=>{
            if(result.isConfirmed){
                // مسح البيانات المحظة
                localStorage.removeItem("savedPlans");
                // تفريغ البيانات
                savedPlans = [];
                // مسح كروت My Plans وإظهار الحالة الفارغة
                const plansContainer =
                document.getElementById("plans-content");
                if(plansContainer){
                    plansContainer.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-icon">
                            <i class="fa-solid fa-heart-crack"></i>
                        </div>
                        <h3>No Saved Plans Yet</h3>
                        <p>
                        Start exploring and save holidays, events, or long weekends you like!
                        </p>
                        <button class="btn-primary" id="start-exploring-btn">
                            <i class="fa-solid fa-compass"></i>
                            Start Exploring
                        </button>
                    </div>

                    `;
                }

                // تحديث العداد
                updatePlansCount();

                // إرجاع القلوب لشكلها الطبيعي
                document.querySelectorAll(
                    ".holiday-action-btn i, .event-card-save i, .btn-event i"
                )
                .forEach(icon=>{
                    icon.classList.remove("fa-solid");
                    icon.classList.add("fa-regular");
                });
                Swal.fire({
                    icon:"success",
                    title:"Cleared!",
                    text:"All saved plans have been removed",
                    timer:1500,
                    showConfirmButton:false
                });
            }
        });
    });
}