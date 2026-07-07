 const cityInput = document.querySelector(".city-input");
    const searchBtn = document.querySelector(".search-btn");
    const notFoundSection = document.querySelector(".not-found");
    const searchCitySection = document.querySelector(".search-city");
    const weatherInfoSection = document.querySelector(".weather-info");

    const countryText = document.querySelector(".country-text");
    const tempTxt = document.querySelector(".temp-txt");
    const conditionTxt = document.querySelector(".condition-txt");
    const humidityValueTxt = document.querySelector('.humidity-value-txt');
    const windValueTxt = document.querySelector('.wind-value-txt');
    const weatherSummaryImg = document.querySelector('.weather-summary-img');
    const currentDateTxt = document.querySelector('.current-date-txt');

    const apikey = "966bbba46ea3881fa69536b8a7b33dbb";

    searchBtn.addEventListener('click', () => {
      if (cityInput.value.trim() !== '') {
        updateWeatherInfo(cityInput.value);
        cityInput.value = '';
        cityInput.blur();
      }
    });

    cityInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && cityInput.value.trim() !== '') {
        updateWeatherInfo(cityInput.value);
        cityInput.value = '';
        cityInput.blur();
      }
    });

    async function getFetchData(endpoint, city) {
      const apiurl = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${city}&appid=${apikey}&units=metric`;
      const response = await fetch(apiurl);
      return response.json();
    }

    async function updateWeatherInfo(city) {
      const weatherData = await getFetchData("weather", city);

      if (Number(weatherData.cod) !== 200) {
        showDisplaySection(notFoundSection);
        return;
      }

      const {
        name: cityName,
        main: { temp, humidity },
        weather: [{ main: weatherMain }],
        wind: { speed }
      } = weatherData;

      countryText.textContent = cityName;
      tempTxt.textContent = `${Math.round(temp)} °C`;
      conditionTxt.textContent = weatherMain;
      humidityValueTxt.textContent = `${humidity}%`;
      windValueTxt.textContent = `${speed} M/S`;

      const currentDate = new Date();
      currentDateTxt.textContent = currentDate.toDateString();

      if (weatherMain.toLowerCase().includes("cloud")) {
        weatherSummaryImg.textContent = "☁️";
      } else if (weatherMain.toLowerCase().includes("rain")) {
        weatherSummaryImg.textContent = "🌧️";
      } else if (weatherMain.toLowerCase().includes("clear")) {
        weatherSummaryImg.textContent = "☀️";
      } else {
        weatherSummaryImg.textContent = "🌤️";
      }

      showDisplaySection(weatherInfoSection);

      // ✅ NEW: forecast call
      updateForecast(city);
    }

    async function updateForecast(city) {
      const forecastData = await getFetchData("forecast", city);

      const container = document.querySelector(".forecast-itmes-container");
      container.innerHTML = "";

      const dailyData = forecastData.list.filter(item => item.dt_txt.includes("12:00:00"));

      dailyData.slice(0, 4).forEach(item => {
        const date = new Date(item.dt_txt);
        const day = date.toDateString().slice(0, 10);

        const temp = Math.round(item.main.temp);
        const weatherMain = item.weather[0].main;
        const rainChance = item.clouds.all;

        let emoji = "🌤️";
        if (weatherMain.toLowerCase().includes("cloud")) emoji = "☁️";
        else if (weatherMain.toLowerCase().includes("rain")) emoji = "🌧️";
        else if (weatherMain.toLowerCase().includes("clear")) emoji = "☀️";

        const div = document.createElement("div");
        div.classList.add("forecast-itme");

        div.innerHTML = `
          <h3 class="forecast-itme-daye regular-txt">${day}</h3>
          <h3 class="forecast-itme-img">${emoji}</h3>
          <h3 class="forecast-itme-temp">${temp} °C</h3>
          <h5 class="regular-txt">☁️ ${rainChance}%</h5>
        `;

        container.appendChild(div);
      });
    }

    function showDisplaySection(section) {
      [weatherInfoSection, searchCitySection, notFoundSection].forEach(sec => {
        sec.s&& tyle.display = 'none';
      });
      section.style.display = 'block';
    }
    
    const suggestionsBox = document.querySelector(".suggestions-box");

// 🔍 live search from API
cityInput.addEventListener("input", async () => {
  const input = cityInput.value.trim();

  suggestionsBox.innerHTML = "";

  if (input.length < 2) return; // minimum 2 letters

  try {
    const res = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${input}&limit=8&appid=${apikey}`
    );

    const data = await res.json();

    data.forEach(city => {
      const div = document.createElement("div");

      // city name + country
      div.textContent = `${city.name}, ${city.country}`;

      div.addEventListener("click", () => {
        cityInput.value = city.name;
        suggestionsBox.innerHTML = "";

        updateWeatherInfo(city.name);
      });

      suggestionsBox.appendChild(div);
    });

  } catch (error) {
    console.log("Suggestion error:", error);
  }
});

// click outside close
document.addEventListener("click", (e) => {
  if (!e.target.closest("header")) {
    suggestionsBox.innerHTML = "";
  }
});