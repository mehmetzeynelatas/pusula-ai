(() => {
  "use strict";

  const STORAGE_KEY = "pusula_ai_state_v1";

  const CITY_PRESETS = {
    istanbul: { name: "İstanbul", lat: 41.0422, lng: 29.0067, fallbackTemp: 11, fallbackFeels: 9, fallbackWind: 18, fallbackRain: 35, fallbackCode: 2 },
    ankara: { name: "Ankara", lat: 39.9208, lng: 32.8541, fallbackTemp: 5, fallbackFeels: 2, fallbackWind: 14, fallbackRain: 20, fallbackCode: 3 },
    izmir: { name: "İzmir", lat: 38.4192, lng: 27.1287, fallbackTemp: 15, fallbackFeels: 14, fallbackWind: 16, fallbackRain: 15, fallbackCode: 1 },
    eskisehir: { name: "Eskişehir", lat: 39.7767, lng: 30.5206, fallbackTemp: 6, fallbackFeels: 3, fallbackWind: 15, fallbackRain: 25, fallbackCode: 2 },
    bursa: { name: "Bursa", lat: 40.1885, lng: 29.061, fallbackTemp: 10, fallbackFeels: 8, fallbackWind: 12, fallbackRain: 30, fallbackCode: 3 },
    antalya: { name: "Antalya", lat: 36.8969, lng: 30.7133, fallbackTemp: 17, fallbackFeels: 17, fallbackWind: 10, fallbackRain: 10, fallbackCode: 0 },
    trabzon: { name: "Trabzon", lat: 41.0015, lng: 39.7178, fallbackTemp: 10, fallbackFeels: 7, fallbackWind: 19, fallbackRain: 65, fallbackCode: 61 },
  };

  const WEATHER_SCENARIOS = {
    sim_rainy: { cityLabel: "Test Senaryosu (Yağmurlu)", temp: 9, feelsLike: 6, wind: 24, rainProb: 85, humidity: 86, code: 63, minTemp: 7, maxTemp: 11 },
    sim_snow: { cityLabel: "Test Senaryosu (Karlı)", temp: -1, feelsLike: -5, wind: 20, rainProb: 75, humidity: 88, code: 73, minTemp: -4, maxTemp: 1 },
    sim_hot: { cityLabel: "Test Senaryosu (Sıcak)", temp: 30, feelsLike: 31, wind: 11, rainProb: 5, humidity: 42, code: 0, minTemp: 21, maxTemp: 32 },
  };

  const LOCATION_PRESETS = {
    besiktas: { label: "Beşiktaş Meydan, İstanbul", lat: 41.0422, lng: 29.0067 },
    kadikoy: { label: "Kadıköy Rıhtım, İstanbul", lat: 40.9905, lng: 29.0291 },
    kizilay: { label: "Kızılay, Ankara", lat: 39.9208, lng: 32.8541 },
    bornova: { label: "Bornova, İzmir", lat: 38.4622, lng: 27.2165 },
    odunpazari: { label: "Odunpazarı, Eskişehir", lat: 39.7667, lng: 30.5256 },
  };

  const DEFAULT_STATE = {
    theme: "light",
    userName: "",
    coldSensitivity: "normal",
    selectedWeatherCity: "current",
    aiProvider: "builtin",
    apiKey: "",
    apiEndpoint: "https://api.openai.com/v1/chat/completions",
    currentLocation: {
      label: "Beşiktaş Meydan (Örnek)",
      lat: 41.0422,
      lng: 29.0067,
      isGps: false,
    },
    places: {
      home: { name: "Evim", lat: 40.9905, lng: 29.0291, color: "#1f6e78" },
      dorm: { name: "Yurdum", lat: 41.0672, lng: 28.9942, color: "#d95d39" },
      school: { name: "Okulum", lat: 41.1055, lng: 29.0235, color: "#2a7d4f" },
    },
    notes: [],
  };

  const TURKISH_MONTHS = [
    "Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran",
    "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık",
  ];

  const TURKISH_DAYS = [
    "Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi",
  ];

  let state = loadState();
  let currentWeather = {
    cityLabel: "İstanbul",
    temp: 11,
    feelsLike: 9,
    wind: 18,
    rainProb: 35,
    humidity: 68,
    code: 2,
    minTemp: 7,
    maxTemp: 13,
    isLive: false,
    isScenario: false,
    updatedAt: null,
  };

  const el = {
    greetingSubtitle: document.getElementById("greeting-subtitle"),
    liveDateLabel: document.getElementById("live-date-label"),
    liveTimeLabel: document.getElementById("live-time-label"),
    btnThemeToggle: document.getElementById("btn-theme-toggle"),
    iconMoon: document.getElementById("icon-moon"),
    iconSun: document.getElementById("icon-sun"),
    btnOpenSettings: document.getElementById("btn-open-settings"),
    btnCloseSettings: document.getElementById("btn-close-settings"),
    settingsModal: document.getElementById("settings-modal"),
    settingsForm: document.getElementById("settings-form"),
    settingsError: document.getElementById("settings-error"),
    btnResetDefaults: document.getElementById("btn-reset-defaults"),
    chatMessages: document.getElementById("chat-messages"),
    chatForm: document.getElementById("chat-form"),
    chatInput: document.getElementById("chat-input"),
    btnClearChat: document.getElementById("btn-clear-chat"),
    btnDailyBrief: document.getElementById("btn-daily-brief"),
    aiModeLabel: document.getElementById("ai-mode-label"),
    weatherLocationLabel: document.getElementById("weather-location-label"),
    weatherCitySelect: document.getElementById("weather-city-select"),
    btnRefreshWeather: document.getElementById("btn-refresh-weather"),
    weatherIcon: document.getElementById("weather-icon"),
    weatherTemp: document.getElementById("weather-temp"),
    weatherConditionText: document.getElementById("weather-condition-text"),
    weatherFeels: document.getElementById("weather-feels"),
    weatherRain: document.getElementById("weather-rain"),
    weatherWind: document.getElementById("weather-wind"),
    weatherSourceBadge: document.getElementById("weather-source-badge"),
    outfitSummaryText: document.getElementById("outfit-summary-text"),
    outfitTags: document.getElementById("outfit-tags"),
    currentLocSummary: document.getElementById("current-loc-summary"),
    btnDetectGps: document.getElementById("btn-detect-gps"),
    btnEditPlaces: document.getElementById("btn-edit-places"),
    distanceRadarSvg: document.getElementById("distance-radar-svg"),
    placesList: document.getElementById("places-list"),
    nearestCallout: document.getElementById("nearest-callout"),
    timeYearTag: document.getElementById("time-year-tag"),
    timeProgressGrid: document.getElementById("time-progress-grid"),
    inputCurrentLabel: document.getElementById("input-current-label"),
    inputCurrentCoords: document.getElementById("input-current-coords"),
    btnModalGps: document.getElementById("btn-modal-gps"),
    presetLocationSelect: document.getElementById("preset-location-select"),
    inputHomeName: document.getElementById("input-home-name"),
    inputHomeCoords: document.getElementById("input-home-coords"),
    inputDormName: document.getElementById("input-dorm-name"),
    inputDormCoords: document.getElementById("input-dorm-coords"),
    inputSchoolName: document.getElementById("input-school-name"),
    inputSchoolCoords: document.getElementById("input-school-coords"),
    inputUserName: document.getElementById("input-user-name"),
    selectColdSensitivity: document.getElementById("select-cold-sensitivity"),
    selectAiProvider: document.getElementById("select-ai-provider"),
    inputApiKey: document.getElementById("input-api-key"),
    inputApiEndpoint: document.getElementById("input-api-endpoint"),
    openaiEndpointWrap: document.getElementById("openai-endpoint-wrap"),
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(DEFAULT_STATE);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(DEFAULT_STATE),
        ...parsed,
        currentLocation: { ...DEFAULT_STATE.currentLocation, ...(parsed.currentLocation || {}) },
        places: {
          home: { ...DEFAULT_STATE.places.home, ...(parsed.places?.home || {}) },
          dorm: { ...DEFAULT_STATE.places.dorm, ...(parsed.places?.dorm || {}) },
          school: { ...DEFAULT_STATE.places.school, ...(parsed.places?.school || {}) },
        },
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      };
    } catch {
      return structuredClone(DEFAULT_STATE);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    el.iconMoon.classList.toggle("hidden", isDark);
    el.iconSun.classList.toggle("hidden", !isDark);
  }

  // Coordinate & Google Maps URL parser
  function parseCoordInput(text) {
    if (!text) return null;
    const str = String(text).trim();
    const pinMatch = str.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
    if (pinMatch) {
      return validateLatLng(parseFloat(pinMatch[1]), parseFloat(pinMatch[2]));
    }
    const mapsAtMatch = str.match(/@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
    if (mapsAtMatch) {
      return validateLatLng(parseFloat(mapsAtMatch[1]), parseFloat(mapsAtMatch[2]));
    }
    const mapsQueryMatch = str.match(/[?&](?:q|ll|destination)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
    if (mapsQueryMatch) {
      return validateLatLng(parseFloat(mapsQueryMatch[1]), parseFloat(mapsQueryMatch[2]));
    }
    const pairMatch = str.match(/(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)/);
    if (pairMatch) {
      return validateLatLng(parseFloat(pairMatch[1]), parseFloat(pairMatch[2]));
    }
    return null;
  }

  function validateLatLng(lat, lng) {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
    return { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) };
  }

  function formatCoords(loc) {
    return `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`;
  }

  // Haversine & Bearing calculations
  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function toDeg(rad) {
    return (rad * 180) / Math.PI;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  function calculateBearing(lat1, lng1, lat2, lng2) {
    const y = Math.sin(toRad(lng2 - lng1)) * Math.cos(toRad(lat2));
    const x =
      Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
      Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(toRad(lng2 - lng1));
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  }

  function bearingToTurkish(deg) {
    const dirs = ["Kuzey", "Kuzeydoğu", "Doğu", "Güneydoğu", "Güney", "Güneybatı", "Batı", "Kuzeybatı"];
    return dirs[Math.round(deg / 45) % 8];
  }

  function formatDistance(km) {
    if (km < 1) return `${Math.round(km * 1000)} m`;
    return `${km.toFixed(2).replace(".", ",")} km`;
  }

  function formatMinutes(minutes) {
    if (minutes < 1) return "1 dk";
    if (minutes < 60) return `${Math.round(minutes)} dk`;
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    return m > 0 ? `${h} sa ${m} dk` : `${h} sa`;
  }

  function computeDistances() {
    const cur = state.currentLocation;
    const items = Object.entries(state.places).map(([key, place]) => {
      const airKm = haversineKm(cur.lat, cur.lng, place.lat, place.lng);
      const roadKm = airKm * 1.28;
      const bearing = calculateBearing(cur.lat, cur.lng, place.lat, place.lng);
      return {
        key,
        name: place.name,
        color: place.color,
        lat: place.lat,
        lng: place.lng,
        airKm,
        roadKm,
        bearing,
        direction: bearingToTurkish(bearing),
        walkMins: (roadKm / 4.8) * 60,
        transitMins: (roadKm / 22) * 60 + 5,
        driveMins: (roadKm / 30) * 60,
      };
    });
    const sorted = [...items].sort((a, b) => a.airKm - b.airKm);
    return { items, nearest: sorted[0] };
  }

  function renderDistances() {
    const { items, nearest } = computeDistances();
    el.currentLocSummary.textContent = `${state.currentLocation.label} (${formatCoords(state.currentLocation)})`;

    el.placesList.innerHTML = items
      .map((item) => {
        const isNearest = nearest && item.key === nearest.key;
        return `
          <div class="place-row ${isNearest ? "is-nearest" : ""}">
            <div class="place-title-wrap">
              <span class="place-dot" style="background:${item.color}"></span>
              <div style="min-width:0">
                <div class="place-name">${escapeHtml(item.name)}</div>
                <div class="place-sub">${item.direction} · Yürüyüş ~${formatMinutes(item.walkMins)}</div>
              </div>
            </div>
            <div class="place-distance-wrap">
              <div class="place-dist-main mono-num">${formatDistance(item.airKm)}</div>
              <div class="place-eta">Yol ~${formatDistance(item.roadKm)} · Araç ${formatMinutes(item.driveMins)}</div>
            </div>
          </div>
        `;
      })
      .join("");

    if (nearest) {
      el.nearestCallout.textContent = `Şu an en yakın nokta: ${nearest.name} (kuş uçuşu ${formatDistance(nearest.airKm)}, tahmini yol ${formatDistance(nearest.roadKm)} · toplu taşıma ~${formatMinutes(nearest.transitMins)}).`;
    }

    renderRadarSvg(items);
  }

  function renderRadarSvg(items) {
    const size = 220;
    const cx = size / 2;
    const cy = size / 2;
    const maxRadius = 60;
    const maxDist = Math.max(...items.map((i) => i.airKm), 1);

    const gridCircles = [0.33, 0.66, 1]
      .map(
        (ratio) =>
          `<circle cx="${cx}" cy="${cy}" r="${(maxRadius * ratio).toFixed(1)}" fill="none" stroke="currentColor" stroke-opacity="0.14" stroke-dasharray="3 3" />`
      )
      .join("");

    const cardinalLabels = [
      { label: "K", x: cx, y: 14 },
      { label: "D", x: size - 12, y: cy + 4 },
      { label: "G", x: cx, y: size - 6 },
      { label: "B", x: 12, y: cy + 4 },
    ]
      .map(
        (c) =>
          `<text x="${c.x}" y="${c.y}" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor" fill-opacity="0.5">${c.label}</text>`
      )
      .join("");

    const points = items
      .map((item) => {
        const normalized = Math.max(0.25, item.airKm / maxDist);
        const r = normalized * maxRadius;
        const rad = toRad(item.bearing - 90);
        const x = cx + r * Math.cos(rad);
        const y = cy + r * Math.sin(rad);
        const labelOffsetY = y < cy ? -10 : 16;
        const labelX = Math.max(30, Math.min(size - 30, x));
        const labelY = Math.max(30, Math.min(size - 22, y + labelOffsetY));
        return `
          <line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${item.color}" stroke-width="1.6" stroke-opacity="0.55" />
          <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5.5" fill="${item.color}" />
          <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="currentColor">${escapeHtml(item.name)}</text>
        `;
      })
      .join("");

    el.distanceRadarSvg.innerHTML = `
      <g color="var(--text-muted)">
        ${gridCircles}
        <line x1="${cx}" y1="22" x2="${cx}" y2="${size - 22}" stroke="currentColor" stroke-opacity="0.12" />
        <line x1="22" y1="${cy}" x2="${size - 22}" y2="${cy}" stroke="currentColor" stroke-opacity="0.12" />
        ${cardinalLabels}
      </g>
      ${points}
      <circle cx="${cx}" cy="${cy}" r="6" fill="var(--accent)" />
      <circle cx="${cx}" cy="${cy}" r="11" fill="var(--accent)" fill-opacity="0.18" />
    `;
  }

  // Time progress calculations (Monday-first week)
  function computeTimeProgress(now = new Date()) {
    const y = now.getFullYear();
    const m = now.getMonth();
    const d = now.getDate();

    const startYear = new Date(y, 0, 1, 0, 0, 0, 0);
    const endYear = new Date(y + 1, 0, 1, 0, 0, 0, 0);
    const yearPct = ((now - startYear) / (endYear - startYear)) * 100;
    const totalDaysInYear = Math.round((endYear - startYear) / 86400000);
    const dayOfYear = Math.floor((now - startYear) / 86400000) + 1;

    const startMonth = new Date(y, m, 1, 0, 0, 0, 0);
    const endMonth = new Date(y, m + 1, 1, 0, 0, 0, 0);
    const monthPct = ((now - startMonth) / (endMonth - startMonth)) * 100;
    const daysInMonth = Math.round((endMonth - startMonth) / 86400000);

    const mondayOffset = (now.getDay() + 6) % 7;
    const startWeek = new Date(y, m, d - mondayOffset, 0, 0, 0, 0);
    const endWeek = new Date(y, m, d - mondayOffset + 7, 0, 0, 0, 0);
    const weekPct = ((now - startWeek) / (endWeek - startWeek)) * 100;

    const startDay = new Date(y, m, d, 0, 0, 0, 0);
    const endDay = new Date(y, m, d + 1, 0, 0, 0, 0);
    const dayPct = ((now - startDay) / (endDay - startDay)) * 100;

    const msLeftDay = endDay - now;
    const hrsLeftDay = Math.floor(msLeftDay / 3600000);
    const minsLeftDay = Math.floor((msLeftDay % 3600000) / 60000);

    return {
      now,
      year: y,
      monthName: TURKISH_MONTHS[m],
      dayName: TURKISH_DAYS[now.getDay()],
      yearPct,
      monthPct,
      weekPct,
      dayPct,
      dayOfYear,
      totalDaysInYear,
      daysLeftYear: totalDaysInYear - dayOfYear,
      dayOfMonth: d,
      daysInMonth,
      daysLeftMonth: daysInMonth - d,
      dayOfWeek: mondayOffset + 1,
      daysLeftWeek: 7 - (mondayOffset + 1),
      dayRemainingText: `${hrsLeftDay} sa ${minsLeftDay} dk kaldı`,
    };
  }

  function renderTimeProgress() {
    const t = computeTimeProgress(new Date());
    const pad = (n) => String(n).padStart(2, "0");
    el.liveDateLabel.textContent = `${t.now.getDate()} ${t.monthName} ${t.year}, ${t.dayName}`;
    el.liveTimeLabel.textContent = `${pad(t.now.getHours())}:${pad(t.now.getMinutes())}:${pad(t.now.getSeconds())}`;
    el.timeYearTag.textContent = String(t.year);

    const hour = t.now.getHours();
    const greeting =
      hour < 6 ? "İyi geceler" :
      hour < 12 ? "Günaydın" :
      hour < 18 ? "İyi günler" : "İyi akşamlar";
    const namePart = state.userName ? `, ${state.userName}` : "";
    el.greetingSubtitle.textContent = `${greeting}${namePart} · Şahsi asistanın, konum ve zaman rehberin`;

    const cards = [
      {
        label: "Yıl",
        pct: t.yearPct,
        cls: "",
        detail: `${t.dayOfYear}. / ${t.totalDaysInYear} gün · ${t.daysLeftYear} gün kaldı`,
      },
      {
        label: `Ay (${t.monthName})`,
        pct: t.monthPct,
        cls: "warm",
        detail: `${t.dayOfMonth}. / ${t.daysInMonth} gün · ${t.daysLeftMonth} gün kaldı`,
      },
      {
        label: "Hafta (Pzt–Paz)",
        pct: t.weekPct,
        cls: "success",
        detail: `${t.dayOfWeek}. / 7 gün (${t.dayName}) · ${t.daysLeftWeek} gün kaldı`,
      },
      {
        label: "Gün",
        pct: t.dayPct,
        cls: "amber",
        detail: t.dayRemainingText,
      },
    ];

    el.timeProgressGrid.innerHTML = cards
      .map(
        (c) => `
          <div class="progress-card">
            <div class="progress-top">
              <span class="progress-label">${c.label}</span>
              <span class="progress-pct mono-num">%${c.pct.toFixed(2).replace(".", ",")}</span>
            </div>
            <div class="progress-track" role="progressbar" aria-valuenow="${c.pct.toFixed(1)}" aria-valuemin="0" aria-valuemax="100">
              <div class="progress-fill ${c.cls}" style="width:${Math.min(100, c.pct).toFixed(2)}%"></div>
            </div>
            <div class="progress-detail">${c.detail}</div>
          </div>
        `
      )
      .join("");
  }

  // Weather interpretation & Outfit advice engine
  function decodeWeatherCode(code) {
    if (code === 0) return { text: "Açık / Güneşli", icon: "☀️" };
    if (code <= 2) return { text: "Az Bulutlu", icon: "⛅" };
    if (code === 3) return { text: "Çok Bulutlu", icon: "☁️" };
    if (code === 45 || code === 48) return { text: "Sisli", icon: "🌫️" };
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { text: "Yağmurlu", icon: "🌧️" };
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return { text: "Karlı", icon: "❄️" };
    if (code >= 95) return { text: "Fırtınalı", icon: "⛈️" };
    return { text: "Parçalı Bulutlu", icon: "🌤️" };
  }

  function generateOutfitAdvice(weather = currentWeather) {
    let offset = 0;
    if (state.coldSensitivity === "cold") offset = -3;
    if (state.coldSensitivity === "warm") offset = 3;

    const effTemp = weather.feelsLike + offset;
    const isRainy = weather.rainProb >= 40 || (weather.code >= 51 && weather.code <= 82) || weather.code >= 95;
    const isWindy = weather.wind >= 22;
    const isSnowy = (weather.code >= 71 && weather.code <= 77) || weather.code === 85 || weather.code === 86;

    const items = [];
    let summary = "";

    if (effTemp <= 3) {
      summary = "Hava oldukça soğuk. Katmanlı giyinip rüzgar geçirmeyen kalın bir dış giyim tercih etmelisin.";
      items.push("Termal / kalın kazak", "Şişme mont veya kaşe kaban", "Atkı, bere & eldiven", "Kalın çorap & bot");
    } else if (effTemp <= 10) {
      summary = "Serin ve üşütebilecek bir hava var. İçine uzun kollu bir parça alıp üzerine orta-kalın ceket giymek ideal.";
      items.push("Sweatshirt veya triko", "Kaban / kalın ceket", "Uzun pantolon", "Kapalı spor ayakkabı / bot");
    } else if (effTemp <= 16) {
      summary = "Ilık-serin arası geçiş havası. Akşam serinliğine karşı çıkarılabilir hafif bir dış katman çok işe yarar.";
      items.push("Tişört + ince hırka/gömlek", "Trençkot veya kot ceket", "Sneaker", "Jean / chino pantolon");
    } else if (effTemp <= 23) {
      summary = "Oldukça konforlu bir hava. Gün içinde tişört veya ince gömlek yeterli olur; gölgede hafif esintiye dikkat.";
      items.push("Pamuklu tişört / keten gömlek", "İnce açık ceket (akşam için)", "Rahat pantolon", "Hafif sneaker");
    } else {
      summary = "Hava sıcak. Nefes alan açık renkli kıyafetler tercih edip su almayı unutma.";
      items.push("Nefes alan tişört / keten", "Şort veya ince pantolon", "Güneş gözlüğü", "Açık renkli rahat ayakkabı");
    }

    if (isSnowy) {
      summary += " Kar yağışı nedeniyle kaymaz tabanlı su geçirmez bot giymeni öneririm.";
      items.push("Su geçirmez kaymaz bot");
    } else if (isRainy) {
      summary += " Yağış ihtimali yüksek; yanına mutlaka katlanabilir şemsiye ve su itici bir dış katman al.";
      items.push("Şemsiye", "Su geçirmez yağmurluk/ayakkabı");
    }

    if (isWindy && effTemp <= 18) {
      summary += " Rüzgar sert esiyor; fermuarlı veya rüzgar kesen bir üst katman iyi olur.";
      items.push("Rüzgarlık");
    }

    return { summary, items: [...new Set(items)] };
  }

  async function fetchWeather() {
    const selected = state.selectedWeatherCity;

    if (WEATHER_SCENARIOS[selected]) {
      currentWeather = {
        ...WEATHER_SCENARIOS[selected],
        isLive: false,
        isScenario: true,
        updatedAt: new Date(),
      };
      renderWeather();
      return;
    }

    let targetLat = state.currentLocation.lat;
    let targetLng = state.currentLocation.lng;
    let label = state.currentLocation.label;
    let preset = CITY_PRESETS.istanbul;

    if (selected !== "current" && CITY_PRESETS[selected]) {
      preset = CITY_PRESETS[selected];
      targetLat = preset.lat;
      targetLng = preset.lng;
      label = preset.name;
    }

    el.weatherSourceBadge.textContent = "Güncelleniyor...";

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${targetLat}&longitude=${targetLng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeout);
      if (!res.ok) throw new Error("Weather fetch failed");
      const data = await res.json();
      const cur = data.current;
      const daily = data.daily;

      currentWeather = {
        cityLabel: label,
        temp: Math.round(cur.temperature_2m),
        feelsLike: Math.round(cur.apparent_temperature),
        wind: Math.round(cur.wind_speed_10m),
        humidity: Math.round(cur.relative_humidity_2m),
        rainProb: daily?.precipitation_probability_max?.[0] ?? (cur.precipitation > 0 ? 75 : 15),
        code: cur.weather_code ?? 1,
        minTemp: daily?.temperature_2m_min?.[0] != null ? Math.round(daily.temperature_2m_min[0]) : Math.round(cur.temperature_2m - 4),
        maxTemp: daily?.temperature_2m_max?.[0] != null ? Math.round(daily.temperature_2m_max[0]) : Math.round(cur.temperature_2m + 3),
        isLive: true,
        isScenario: false,
        updatedAt: new Date(),
      };
    } catch {
      currentWeather = {
        cityLabel: label,
        temp: preset.fallbackTemp,
        feelsLike: preset.fallbackFeels,
        wind: preset.fallbackWind,
        humidity: 64,
        rainProb: preset.fallbackRain,
        code: preset.fallbackCode,
        minTemp: preset.fallbackTemp - 4,
        maxTemp: preset.fallbackTemp + 3,
        isLive: false,
        isScenario: false,
        updatedAt: new Date(),
      };
    }

    renderWeather();
  }

  function renderWeather() {
    const decoded = decodeWeatherCode(currentWeather.code);
    el.weatherLocationLabel.textContent = `${currentWeather.cityLabel} · Günlük ${currentWeather.minTemp}° / ${currentWeather.maxTemp}°`;
    el.weatherIcon.textContent = decoded.icon;
    el.weatherTemp.textContent = `${currentWeather.temp}°C`;
    el.weatherConditionText.textContent = decoded.text;
    el.weatherFeels.textContent = `${currentWeather.feelsLike}°C`;
    el.weatherRain.textContent = `%${currentWeather.rainProb}`;
    el.weatherWind.textContent = `${currentWeather.wind} km/s`;
    el.weatherSourceBadge.textContent = currentWeather.isLive
      ? "Canlı Veri"
      : currentWeather.isScenario
      ? "Test Senaryosu"
      : "Örnek / Çevrimdışı";

    const advice = generateOutfitAdvice(currentWeather);
    el.outfitSummaryText.textContent = advice.summary;
    el.outfitTags.innerHTML = advice.items
      .map((item) => `<span class="outfit-tag">${escapeHtml(item)}</span>`)
      .join("");
  }

  // GPS geolocation with reverse lookup attempt
  async function detectGpsLocation() {
    if (!navigator.geolocation) {
      addSystemFeedback("Tarayıcın konum servisini desteklemiyor. Ayarlardan manuel konum veya hazır şehir seçebilirsin.");
      return;
    }

    el.currentLocSummary.textContent = "GPS konumu alınıyor...";

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        let label = "Anlık GPS Konumu";

        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=tr`
          );
          if (res.ok) {
            const data = await res.json();
            const addr = data.address || {};
            const area = addr.suburb || addr.neighbourhood || addr.town || addr.district || addr.city;
            const city = addr.city || addr.province || "";
            if (area && city && area !== city) label = `${area}, ${city}`;
            else if (area || city) label = area || city;
          }
        } catch {
          // Keep default GPS label if reverse geocode fails
        }

        state.currentLocation = { label, lat, lng, isGps: true };
        saveState();
        renderDistances();
        fetchWeather();
        syncModalFields();
        addSystemFeedback(`Anlık konumun güncellendi: ${label} (${formatCoords(state.currentLocation)}).`);
      },
      () => {
        renderDistances();
        addSystemFeedback("Konum izni alınamadı veya engellendi. Ayarlar > Konumlar bölümünden kendi koordinatını veya Google Haritalar linkini girebilirsin.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  // Personal AI Assistant (Built-in Turkish Engine + Optional External LLM)
  function buildLiveSystemPrompt() {
    const t = computeTimeProgress(new Date());
    const { items, nearest } = computeDistances();
    const advice = generateOutfitAdvice(currentWeather);
    const distLines = items
      .map(
        (i) =>
          `- ${i.name}: kuş uçuşu ${formatDistance(i.airKm)}, tahmini yol ${formatDistance(i.roadKm)}, yürüyüş ~${formatMinutes(i.walkMins)}, toplu taşıma ~${formatMinutes(i.transitMins)}, araç ~${formatMinutes(i.driveMins)}`
      )
      .join("\n");

    return `Sen kullanıcının samimi, pratik, Türkçe konuşan şahsi yapay zeka asistanısın (Pusula AI).
Güncel bağlam:
- Kullanıcı adı: ${state.userName || "Belirtilmedi"} | Üşüme hassasiyeti: ${state.coldSensitivity}
- Tarih ve Saat: ${t.now.getDate()} ${t.monthName} ${t.year} ${t.dayName}, ${t.now.toLocaleTimeString("tr-TR")}
- Zaman İlerlemesi: Yılın %${t.yearPct.toFixed(2)}'si, Ayın (%${t.monthPct.toFixed(2)}), Haftanın %${t.weekPct.toFixed(2)}'si, Günün %${t.dayPct.toFixed(2)}'si bitti (${t.dayRemainingText}).
- Anlık Konum: ${state.currentLocation.label} (${formatCoords(state.currentLocation)})
- Mesafeler:\n${distLines}
- En yakın nokta: ${nearest.name} (${formatDistance(nearest.airKm)})
- Hava Durumu (${currentWeather.cityLabel}): ${currentWeather.temp}°C (hissedilen ${currentWeather.feelsLike}°C), ${decodeWeatherCode(currentWeather.code).text}, yağış ihtimali %${currentWeather.rainProb}, rüzgar ${currentWeather.wind} km/s.
- Temel kıyafet önerisi: ${advice.summary}
Kısa, net, yardımcı ve uygulanabilir yanıtlar ver.`;
  }

  function trySafeMathAndUnits(input) {
    const q = input.toLocaleLowerCase("tr-TR").trim();

    // Percentage of X: e.g. "800'ün %25'i" or "800 %25"
    const pctOfMatch = q.match(/(\d+(?:[.,]\d+)?)\s*(?:'?[uüıi]n)?\s*%(\d+(?:[.,]\d+)?)/);
    if (pctOfMatch && !q.includes("indirim")) {
      const val = parseFloat(pctOfMatch[1].replace(",", "."));
      const pct = parseFloat(pctOfMatch[2].replace(",", "."));
      const res = (val * pct) / 100;
      return `${val} sayısının %${pct}'i: **${Number(res.toFixed(4))}**`;
    }

    // Discount calculation
    const discountMatch =
      q.match(/(\d+(?:[.,]\d+)?)\s*(?:tl|lira)?.*%(\d+(?:[.,]\d+)?)\s*indirim/) ||
      q.match(/%(\d+(?:[.,]\d+)?)\s*indirim.*?(\d+(?:[.,]\d+)?)/);
    if (discountMatch) {
      const a = parseFloat(discountMatch[1].replace(",", "."));
      const b = parseFloat(discountMatch[2].replace(",", "."));
      const price = q.indexOf("%") < q.indexOf(String(discountMatch[1])) ? b : a;
      const pct = q.indexOf("%") < q.indexOf(String(discountMatch[1])) ? a : b;
      const finalPrice = price * (1 - pct / 100);
      return `${price} TL tutarında %${pct} indirimle ödenecek tutar: **${finalPrice.toFixed(2)} TL** (${(price - finalPrice).toFixed(2)} TL tasarruf).`;
    }

    // Simple unit conversions
    const unitMatch = q.match(/(-?\d+(?:[.,]\d+)?)\s*(km|mil|derece|c|°c|f|fahrenheit|kg|lb|dk|dakika|saat)\s*(?:kaç|->|=)?\s*(km|mil|derece|c|°c|f|fahrenheit|kg|lb|dk|dakika|saat)/);
    if (unitMatch) {
      const val = parseFloat(unitMatch[1].replace(",", "."));
      const from = unitMatch[2];
      const to = unitMatch[3];
      if (from === "km" && to === "mil") return `${val} km = **${(val * 0.621371).toFixed(2)} mil**`;
      if (from === "mil" && to === "km") return `${val} mil = **${(val / 0.621371).toFixed(2)} km**`;
      if ((from === "derece" || from === "c" || from === "°c") && (to === "f" || to === "fahrenheit")) {
        return `${val}°C = **${((val * 9) / 5 + 32).toFixed(1)}°F**`;
      }
      if ((from === "f" || from === "fahrenheit") && (to === "derece" || to === "c" || to === "°c")) {
        return `${val}°F = **${(((val - 32) * 5) / 9).toFixed(1)}°C**`;
      }
      if (from === "kg" && to === "lb") return `${val} kg = **${(val * 2.20462).toFixed(2)} lb**`;
      if ((from === "dk" || from === "dakika") && to === "saat") return `${val} dakika = **${(val / 60).toFixed(2)} saat**`;
      if (from === "saat" && (to === "dk" || to === "dakika")) return `${val} saat = **${(val * 60).toFixed(0)} dakika**`;
    }

    // Pure math expression
    const cleaned = q
      .replace(/,/g, ".")
      .replace(/kaç\s*(eder|yapar)?/g, "")
      .replace(/hesapla/g, "")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .trim();

    if (/^[0-9+\-*/().\s]+$/.test(cleaned) && /[0-9]/.test(cleaned) && /[+\-*/]/.test(cleaned)) {
      try {
        const result = Function(`"use strict"; return (${cleaned});`)();
        if (typeof result === "number" && Number.isFinite(result)) {
          return `Hesaplama sonucu: **${Number(result.toFixed(4))}**`;
        }
      } catch {
        return null;
      }
    }
    return null;
  }

  function generateBuiltInReply(rawPrompt) {
    const text = rawPrompt.trim();
    const q = text.toLocaleLowerCase("tr-TR");
    const t = computeTimeProgress(new Date());
    const { items, nearest } = computeDistances();
    const decoded = decodeWeatherCode(currentWeather.code);
    const advice = generateOutfitAdvice(currentWeather);
    const namePrefix = state.userName ? `${state.userName}, ` : "";

    // 1. Not alma / notları gösterme
    if (q.startsWith("not al:") || q.startsWith("hatırlat:")) {
      const noteText = text.replace(/^(not al:|hatırlat:)\s*/i, "").trim();
      if (noteText) {
        state.notes.push({ text: noteText, createdAt: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) });
        saveState();
        return `Notunu kaydettim: "${noteText}" (Toplam ${state.notes.length} notun var. Görmek için "notlarımı göster" yazabilirsin.)`;
      }
    }
    if (q.includes("notlarımı göster") || q === "notlarım" || q === "notlar") {
      if (!state.notes.length) return "Henüz kayıtlı bir notun yok. Eklemek için örneğin `Not al: Akşam şemsiye al` yazabilirsin.";
      return "Kayıtlı notların:\n" + state.notes.map((n, idx) => `${idx + 1}. ${n.text} (${n.createdAt})`).join("\n");
    }

    // 2. Günlük özet
    if (q.includes("günlük özet") || q.includes("özet çıkar") || q.includes("özet ver")) {
      return `${namePrefix}bugünkü kişisel özetin hazır:\n\n` +
        `• Hava (${currentWeather.cityLabel}): ${currentWeather.temp}°C (hissedilen ${currentWeather.feelsLike}°C), ${decoded.text}. ${advice.summary}\n` +
        `• En yakın konumun: ${nearest.name} (${formatDistance(nearest.airKm)}, yürüyerek ~${formatMinutes(nearest.walkMins)}).\n` +
        `• Zaman durumu: Yılın %${t.yearPct.toFixed(2)}'si, ${t.monthName} ayının %${t.monthPct.toFixed(2)}'si, haftanın %${t.weekPct.toFixed(2)}'si ve günün %${t.dayPct.toFixed(2)}'si tamamlandı (${t.dayRemainingText}).`;
    }

    // 3. Uyku / uyanma saati hesaplama
    const wakeMatch = q.match(/(\d{1,2})[:.](\d{2}).*(uyan|kalk)/) || q.match(/(\d{1,2})\s*(?:da|de|'da|'de).*(uyan|kalk)/);
    if (wakeMatch) {
      const h = parseInt(wakeMatch[1], 10);
      const m = wakeMatch[2] ? parseInt(wakeMatch[2], 10) : 0;
      if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
        const wakeMins = h * 60 + m;
        const cycles = [6, 5, 4];
        const times = cycles.map((c) => {
          let total = wakeMins - (c * 90 + 15);
          while (total < 0) total += 1440;
          const hh = String(Math.floor(total / 60)).padStart(2, "0");
          const mm = String(total % 60).padStart(2, "0");
          return `${hh}:${mm} (${(c * 1.5).toFixed(1).replace(".0", "")} saat uyku)`;
        });
        return `Saat ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} civarında dinç uyanmak için (15 dk uykuya dalma payı ve 90 dk'lık uyku döngüleriyle) şu saatlerde yatağa girebilirsin:\n` +
          `• En ideal: ${times[1]}\n• Tam dinlenme: ${times[0]}\n• Kısa uyku: ${times[2]}`;
      }
    }

    // 4. Hızlı matematik, yüzde, indirim veya birim dönüşümü
    const mathUnitReply = trySafeMathAndUnits(text);
    if (mathUnitReply) return mathUnitReply;

    // 5. Hava durumu ve kıyafet soruları
    if (
      q.includes("giy") || q.includes("kıyafet") || q.includes("kombin") ||
      q.includes("hava") || q.includes("mont") || q.includes("şemsiye") ||
      q.includes("üşür") || q.includes("yağmur") || q.includes("sıcaklık")
    ) {
      let extraNote = "";
      if (q.includes("okul") || q.includes("yurt") || q.includes("yurd") || q.includes("yürü")) {
        const target = (q.includes("yurt") || q.includes("yurd"))
          ? items.find((i) => i.key === "dorm")
          : items.find((i) => i.key === "school");
        if (target) {
          extraNote = `\n\nNot: ${target.name} şu an yürüyerek ~${formatMinutes(target.walkMins)} (${formatDistance(target.roadKm)}) mesafede. ` +
            (currentWeather.rainProb >= 40 ? "Yolda ıslanmamak için şemsiyeni yanına almayı unutma." : "Yürüyüş temposunda biraz ısınacağını düşünerek kalın katmanı fermuarlı seçebilirsin.");
        }
      }
      return `${namePrefix}${currentWeather.cityLabel} için güncel hava: **${currentWeather.temp}°C** (hissedilen **${currentWeather.feelsLike}°C**, ${decoded.text}, yağış ihtimali %${currentWeather.rainProb}, rüzgar ${currentWeather.wind} km/s).\n\n` +
        `**Kıyafet Önerim:** ${advice.summary}\n` +
        `• Önerilen parçalar: ${advice.items.join(", ")}.${extraNote}`;
    }

    // 6. Konum & Mesafe soruları (Türkçe ses uyumu ve yumuşama dahil)
    const mentionsHome = /\b(ev|eve|evim|evime|evden|evde)\b/.test(q);
    const mentionsDorm = q.includes("yurt") || q.includes("yurd");
    const mentionsSchool = q.includes("okul") || q.includes("kampüs") || q.includes("üniversite");

    if (
      q.includes("mesafe") || q.includes("uzak") || q.includes("konum") ||
      q.includes("kaç dk") || q.includes("kaç dakika") || q.includes("ne kadar var") ||
      q.includes("kaç km") || mentionsHome || mentionsDorm || mentionsSchool
    ) {
      const targetFilter = items.filter((item) => {
        if (mentionsHome && item.key === "home") return true;
        if (mentionsDorm && item.key === "dorm") return true;
        if (mentionsSchool && item.key === "school") return true;
        return false;
      });
      const list = targetFilter.length ? targetFilter : items;
      const lines = list
        .map(
          (i) =>
            `• **${i.name}** (${i.direction}): Kuş uçuşu ${formatDistance(i.airKm)} · Tahmini yol ${formatDistance(i.roadKm)} (Yürüyüş ~${formatMinutes(i.walkMins)}, Toplu taşıma ~${formatMinutes(i.transitMins)}, Araç ~${formatMinutes(i.driveMins)})`
        )
        .join("\n");
      return `Anlık konumun **${state.currentLocation.label}** baz alınarak mesafelerin:\n\n${lines}\n\nŞu an sana en yakın nokta: **${nearest.name}** (${formatDistance(nearest.airKm)}).`;
    }

    // 7. Zaman ilerlemesi soruları
    if (
      q.includes("yüzde") || q.includes("yıl") || q.includes("ay") ||
      q.includes("hafta") || q.includes("gün") || q.includes("zaman") ||
      q.includes("kaldı") || q.includes("bitti") || q.includes("saat kaç")
    ) {
      return `Şu an (${t.now.getDate()} ${t.monthName} ${t.year} ${t.dayName}, ${t.now.toLocaleTimeString("tr-TR")}) itibarıyla zaman ilerlemen:\n\n` +
        `• **Yıl (${t.year}):** %${t.yearPct.toFixed(2).replace(".", ",")} bitti (${t.dayOfYear}. gün, yıl sonuna ${t.daysLeftYear} gün kaldı).\n` +
        `• **Ay (${t.monthName}):** %${t.monthPct.toFixed(2).replace(".", ",")} bitti (${t.dayOfMonth}/${t.daysInMonth}. gün, ${t.daysLeftMonth} gün kaldı).\n` +
        `• **Hafta:** %${t.weekPct.toFixed(2).replace(".", ",")} bitti (${t.dayName}, haftanın ${t.dayOfWeek}. günü).\n` +
        `• **Gün:** %${t.dayPct.toFixed(2).replace(".", ",")} bitti (${t.dayRemainingText}).`;
    }

    // 8. Basit günlük bilgi / çalışma / motivasyon
    if (q.includes("çalış") || q.includes("ders") || q.includes("pomodoro") || q.includes("odak")) {
      return "Odaklanmak için pratik bir akış önerisi:\n" +
        "• **25 + 5 Pomodoro:** 25 dakika telefon sessizde tek bir konuya odaklan, 5 dakika ayağa kalkıp su iç.\n" +
        "• **İlk 2 Dakika Kuralı:** Başlamak zor geliyorsa sadece 2 dakikalığına notlarını açacağını söyleyerek başla; devamı kendiliğinden gelir.\n" +
        "• 3 turdan sonra 15–20 dakikalık gerçek bir mola ver.";
    }

    if (q.includes("su") || q.includes("sağlık") || q.includes("kahve")) {
      return "Günlük pratik ipucu: Güne 1 bardak su ile başlamak odaklanmayı hızlandırır. Kafeini öğleden sonra geç saatlere bırakmamak (yatmadan en az 7-8 saat önce kesmek) akşam uyku kaliteni belirgin şekilde iyileştirir.";
    }

    if (q.includes("merhaba") || q.includes("selam") || q.includes("nasılsın")) {
      return `Selam${state.userName ? " " + state.userName : ""}! Ben Pusula AI. Bana şunları sorabilirsin:\n` +
        `• "Bugünkü hava durumuna göre ne giymeliyim?"\n` +
        `• "Okula yürüyerek kaç dakikada giderim?"\n` +
        `• "Yılın ve günün yüzde kaçı bitti?"\n` +
        `• "Saat 07:30'da uyanmak için kaçta uyumalıyım?" veya "Not al: ..."`;
    }

    return `Bunu dahili yardımcımda doğrudan bulamadım; ancak şunları hemen yanıtlayabilirim:\n` +
      `• **Hava & Giyim:** "Bugün ne giymeliyim?"\n` +
      `• **Konum & Mesafe:** "Evime, yurduma, okuluma ne kadar var?"\n` +
      `• **Zaman Takibi:** "Yılın, ayın, haftanın, günün yüzde kaçı bitti?"\n` +
      `• **Günlük İşler:** Matematik işlemleri (\`480 * 1.2\`), indirim (\`500 TL %20 indirim\`), birim dönüşümü (\`15 km kaç mil\`), uyku saati ve \`Not al: ...\`.\n\n` +
      `Daha genel sohbetler için **Ayarlar & Konumlar** menüsünden ücretsiz kendi Gemini veya OpenAI API anahtarını bağlayabilirsin.`;
  }

  async function askExternalLlm(prompt) {
    const sys = buildLiveSystemPrompt();
    if (state.aiProvider === "gemini") {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(state.apiKey.trim())}`;
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sys }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        }),
      });
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const data = await res.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!reply) throw new Error("Boş yanıt");
      return reply;
    }

    if (state.aiProvider === "openai") {
      const endpoint = (state.apiEndpoint || "https://api.openai.com/v1/chat/completions").trim();
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.apiKey.trim()}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: sys },
            { role: "user", content: prompt },
          ],
        }),
      });
      if (!res.ok) throw new Error(`API HTTP ${res.status}`);
      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content;
      if (!reply) throw new Error("Boş yanıt");
      return reply;
    }

    return generateBuiltInReply(prompt);
  }

  async function handleUserPrompt(promptText) {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    appendMessage("user", trimmed);
    el.chatInput.value = "";

    const useExternal = state.aiProvider !== "builtin" && state.apiKey.trim().length > 6;

    if (useExternal) {
      const loadingNode = appendMessage("assistant", "Düşünüyorum...", true);
      try {
        const reply = await askExternalLlm(trimmed);
        loadingNode.querySelector(".message-bubble").innerHTML = formatRichText(reply);
      } catch {
        const fallback = generateBuiltInReply(trimmed);
        loadingNode.querySelector(".message-bubble").innerHTML = formatRichText(
          `[Harici API bağlantısına ulaşılamadı, dahili asistan yanıtlıyor]\n\n${fallback}`
        );
      }
    } else {
      const reply = generateBuiltInReply(trimmed);
      appendMessage("assistant", reply);
    }
  }

  function appendMessage(role, text) {
    const wrapper = document.createElement("div");
    wrapper.className = `message ${role}`;

    const meta = document.createElement("div");
    meta.className = "message-meta";
    const time = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
    meta.textContent = role === "user" ? `Sen · ${time}` : `Pusula AI · ${time}`;

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    bubble.innerHTML = formatRichText(text);

    wrapper.appendChild(meta);
    wrapper.appendChild(bubble);
    el.chatMessages.appendChild(wrapper);
    el.chatMessages.scrollTop = el.chatMessages.scrollHeight;
    return wrapper;
  }

  function addSystemFeedback(text) {
    appendMessage("assistant", text);
  }

  function formatRichText(str) {
    return escapeHtml(str).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function updateAiModeLabel() {
    if (state.aiProvider !== "builtin" && state.apiKey.trim()) {
      el.aiModeLabel.textContent = `${state.aiProvider === "gemini" ? "Google Gemini" : "OpenAI"} API bağlı · Canlı bağlam aktif`;
    } else {
      el.aiModeLabel.textContent = "Dahili akıllı asistan aktif · Hava, konum ve zaman verilerine bağlı";
    }
  }

  function syncModalFields() {
    el.settingsError.classList.add("hidden");
    el.settingsError.textContent = "";
    el.inputCurrentLabel.value = state.currentLocation.label;
    el.inputCurrentCoords.value = formatCoords(state.currentLocation);
    el.inputHomeName.value = state.places.home.name;
    el.inputHomeCoords.value = formatCoords(state.places.home);
    el.inputDormName.value = state.places.dorm.name;
    el.inputDormCoords.value = formatCoords(state.places.dorm);
    el.inputSchoolName.value = state.places.school.name;
    el.inputSchoolCoords.value = formatCoords(state.places.school);
    el.inputUserName.value = state.userName;
    el.selectColdSensitivity.value = state.coldSensitivity;
    el.selectAiProvider.value = state.aiProvider;
    el.inputApiKey.value = state.apiKey;
    el.inputApiEndpoint.value = state.apiEndpoint;
    el.openaiEndpointWrap.classList.toggle("hidden", state.aiProvider !== "openai");
  }

  function openSettingsModal() {
    syncModalFields();
    el.settingsModal.classList.remove("hidden");
  }

  function closeSettingsModal() {
    el.settingsModal.classList.add("hidden");
  }

  function bindEvents() {
    el.btnThemeToggle.addEventListener("click", () => {
      state.theme = state.theme === "dark" ? "light" : "dark";
      applyTheme(state.theme);
      saveState();
    });

    el.btnOpenSettings.addEventListener("click", openSettingsModal);
    el.btnEditPlaces.addEventListener("click", openSettingsModal);
    el.btnCloseSettings.addEventListener("click", closeSettingsModal);
    el.settingsModal.addEventListener("click", (e) => {
      if (e.target === el.settingsModal) closeSettingsModal();
    });

    el.selectAiProvider.addEventListener("change", () => {
      el.openaiEndpointWrap.classList.toggle("hidden", el.selectAiProvider.value !== "openai");
    });

    el.presetLocationSelect.addEventListener("change", () => {
      const preset = LOCATION_PRESETS[el.presetLocationSelect.value];
      if (!preset) return;
      el.inputCurrentLabel.value = preset.label;
      el.inputCurrentCoords.value = `${preset.lat}, ${preset.lng}`;
    });

    el.btnModalGps.addEventListener("click", () => {
      detectGpsLocation();
    });

    el.btnDetectGps.addEventListener("click", () => {
      detectGpsLocation();
    });

    el.weatherCitySelect.addEventListener("change", () => {
      state.selectedWeatherCity = el.weatherCitySelect.value;
      saveState();
      fetchWeather();
    });

    el.btnRefreshWeather.addEventListener("click", () => {
      fetchWeather();
    });

    el.settingsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const curCoords = parseCoordInput(el.inputCurrentCoords.value);
      const homeCoords = parseCoordInput(el.inputHomeCoords.value);
      const dormCoords = parseCoordInput(el.inputDormCoords.value);
      const schoolCoords = parseCoordInput(el.inputSchoolCoords.value);

      if (!curCoords || !homeCoords || !dormCoords || !schoolCoords) {
        el.settingsError.textContent = "Koordinat formatı okunamadı. Örnek format: 41.0422, 29.0067 veya Google Haritalar linki yapıştır.";
        el.settingsError.classList.remove("hidden");
        return;
      }

      el.settingsError.classList.add("hidden");

      state.currentLocation = {
        label: el.inputCurrentLabel.value.trim() || "Özel Konum",
        lat: curCoords.lat,
        lng: curCoords.lng,
        isGps: false,
      };
      state.places.home = {
        ...state.places.home,
        name: el.inputHomeName.value.trim() || "Evim",
        lat: homeCoords.lat,
        lng: homeCoords.lng,
      };
      state.places.dorm = {
        ...state.places.dorm,
        name: el.inputDormName.value.trim() || "Yurdum",
        lat: dormCoords.lat,
        lng: dormCoords.lng,
      };
      state.places.school = {
        ...state.places.school,
        name: el.inputSchoolName.value.trim() || "Okulum",
        lat: schoolCoords.lat,
        lng: schoolCoords.lng,
      };

      state.userName = el.inputUserName.value.trim();
      state.coldSensitivity = el.selectColdSensitivity.value;
      state.aiProvider = el.selectAiProvider.value;
      state.apiKey = el.inputApiKey.value.trim();
      state.apiEndpoint = el.inputApiEndpoint.value.trim() || DEFAULT_STATE.apiEndpoint;

      saveState();
      updateAiModeLabel();
      renderDistances();
      renderTimeProgress();
      fetchWeather();
      closeSettingsModal();
      addSystemFeedback("Ayarların ve konum koordinatların güncellendi.");
    });

    el.btnResetDefaults.addEventListener("click", () => {
      const keepTheme = state.theme;
      state = structuredClone(DEFAULT_STATE);
      state.theme = keepTheme;
      saveState();
      syncModalFields();
      updateAiModeLabel();
      renderDistances();
      fetchWeather();
      addSystemFeedback("Örnek konumlar ve varsayılan ayarlar geri yüklendi.");
    });

    el.chatForm.addEventListener("submit", (e) => {
      e.preventDefault();
      handleUserPrompt(el.chatInput.value);
    });

    document.querySelectorAll(".prompt-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        handleUserPrompt(btn.dataset.prompt || btn.textContent);
      });
    });

    el.btnDailyBrief.addEventListener("click", () => {
      handleUserPrompt("Günlük özetimi çıkar");
    });

    el.btnClearChat.addEventListener("click", () => {
      el.chatMessages.innerHTML = "";
      showWelcomeMessage();
    });
  }

  function showWelcomeMessage() {
    const t = computeTimeProgress(new Date());
    const { nearest } = computeDistances();
    appendMessage(
      "assistant",
      `Merhaba${state.userName ? " " + state.userName : ""}! Ben **Pusula AI**, şahsi günlük asistanınım.\n\n` +
        `Şu an **${state.currentLocation.label}** konumundasın; en yakın yer **${nearest.name}** (${formatDistance(nearest.airKm)}). ` +
        `Bugünün %${t.dayPct.toFixed(1).replace(".", ",")}’i ve ${t.year} yılının %${t.yearPct.toFixed(2).replace(".", ",")}’i tamamlandı.\n\n` +
        `Bana hava durumuna göre kıyafet tavsiyesi, ev/yurt/okul mesafelerin, zaman oranları, uyku saati veya hızlı hesaplamalar sorabilirsin.`
    );
  }

  function init() {
    applyTheme(state.theme);
    el.weatherCitySelect.value = state.selectedWeatherCity;
    updateAiModeLabel();
    renderTimeProgress();
    renderDistances();
    renderWeather();
    bindEvents();
    showWelcomeMessage();
    fetchWeather();

    setInterval(renderTimeProgress, 1000);
  }

  init();
})();
