
 
 const apiKey = "5f7a7fdb2785f3a7bd675cc6f658f488";
 const historyList = document.getElementById("historyList");


const currentWeather = document.getElementById("currentWeather");
const cityGrid = document.getElementById("cityGrid");
const cityInput = document.getElementById("cityInput");

const cities = [
    "New York","London","Paris","Tokyo","Sydney",
    "Dubai","Berlin","Rome","Toronto","Mumbai",
    "Delhi","Bangkok","Singapore","Seoul","Madrid"
];

/* SEARCH */
function searchCity() {
    const city = cityInput.value.trim();
    if (!city) return;

    loadMain(city);
    saveHistory(city);
    cityInput.value = "";
}


/* MAIN WEATHER */
async function loadMain(city) {
    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );
        const d = await res.json();
        if (d.cod !== 200) return alert("City not found");

        const iconURL = `https://openweathermap.org/img/wn/${d.weather[0].icon}@2x.png`;

        currentWeather.innerHTML = `
            ${box("Location", d.name + ", " + d.sys.country, iconURL)}
            ${box("Temperature", Math.round(d.main.temp) + " °C", iconURL)}
            ${box("Feels Like", d.main.feels_like + " °C", iconURL)}
            ${box("Humidity", d.main.humidity + " %", iconURL)}
            ${box("Pressure", d.main.pressure + " hPa", iconURL)}
            ${box("Wind Speed", d.wind.speed + " m/s", iconURL)}
            ${box("Visibility", d.visibility / 1000 + " km", iconURL)}
            ${box("Condition", d.weather[0].description, iconURL)}
        `;
    } catch (err) {
        alert("Weather service error");
        console.error(err);
    }
}


/* DATA BOX */
function box(title, value, iconURL) {
    return `
        <div class="data-box">
            <img class="weather-icon" src="${iconURL}" alt="icon">
            <div class="data-title">${title}</div>
            <div class="data-value">${value}</div>
        </div>
    `;
}

/* CITY GRID */
async function loadCityCard(city) {
    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );
        const d = await res.json();
        if (d.cod !== 200) return;

        // Always safe icon handling
        const iconCode = d.weather?.[0]?.icon || "03d"; // fallback = cloudy
        const iconURL = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

        const card = document.createElement("div");
        card.className = "city-card";
        card.innerHTML = `
            <img class="grid-icon" src="${iconURL}" alt="${d.weather[0].main}">
            <strong>${d.name}</strong>
            <div class="grid-temp">${Math.round(d.main.temp)} °C</div>
            <div class="grid-desc">${d.weather[0].main}</div>
        `;

        card.onclick = () => loadMain(d.name);
        cityGrid.appendChild(card);

    } catch (error) {
        console.error("Grid icon error:", error);
    }
}


/* DEFAULT LOAD */
navigator.geolocation?.getCurrentPosition(
    pos => fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&appid=${apiKey}&units=metric`
    ).then(r => r.json()).then(d => loadMain(d.name)),
    () => loadMain("New York")
);

cities.forEach(loadCityCard);
function saveHistory(city) {
    let history = JSON.parse(localStorage.getItem("weatherHistory")) || [];

    city = city.charAt(0).toUpperCase() + city.slice(1).toLowerCase();

    if (!history.includes(city)) {
        history.unshift(city);
        if (history.length > 6) history.pop();
        localStorage.setItem("weatherHistory", JSON.stringify(history));
    }

    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = "";

    const history = JSON.parse(localStorage.getItem("weatherHistory")) || [];

    history.forEach(city => {
        const div = document.createElement("div");
        div.className = "history-item";
        div.textContent = city;
        div.onclick = () => loadMain(city);
        historyList.appendChild(div);
    });
}
