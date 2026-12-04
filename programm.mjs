const channels = new Set(["links", "rechts", "uhr", "musik", "wetter", "news"]);
const links = [...document.querySelectorAll("[data-channel]")];
const screens = [...document.querySelectorAll("[data-screen]")];
const transmission = document.querySelector("#transmission");
const audio = document.querySelector("#audio");
const track = document.querySelector("#track");
const trackStatus = document.querySelector("#track-status");
const music = document.querySelector(".music");
const time = document.querySelector("#clock-time");
const date = document.querySelector("#clock-date");
const refreshWeather = document.querySelector("#weather-refresh");
const temperature = document.querySelector("#temperature");
const condition = document.querySelector("#weather-condition");
const clockFormat = new Intl.DateTimeFormat("de-DE", { timeStyle: "medium" });
const dateFormat = new Intl.DateTimeFormat("de-DE", { dateStyle: "full" });
const weatherSource = "https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.405&current=temperature_2m,weather_code&timezone=Europe%2FBerlin";
let activeChannel;
let trackUrl;
let clockTimer;
let weatherPending;
let lastWeatherTime;

function showClock() {
  const now = new Date();
  time.dateTime = now.toISOString();
  time.textContent = clockFormat.format(now);
  date.textContent = dateFormat.format(now);
}

function weatherLabel(code) {
  if (code === 0) return "Klar";
  if (code <= 3) return "Wolkig";
  if (code === 45 || code === 48) return "Nebel";
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "Schnee";
  if (code >= 95) return "Gewitter";
  return "Niederschlag";
}

async function loadWeather() {
  if (weatherPending) return;
  const request = new AbortController();
  weatherPending = request;
  refreshWeather.disabled = true;
  const timeout = setTimeout(() => request.abort(), 8000);
  try {
    const response = await fetch(weatherSource, { credentials: "omit", signal: request.signal });
    if (!response.ok) throw new Error("Weather request failed");
    const { current } = await response.json();
    if (!Number.isFinite(current?.temperature_2m) || !Number.isInteger(current.weather_code)
        || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(current.time)) throw new Error("Invalid weather reading");
    temperature.value = `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 }).format(current.temperature_2m)} °C`;
    lastWeatherTime = current.time.slice(11);
    condition.textContent = `${weatherLabel(current.weather_code)} · ${lastWeatherTime} Uhr Berliner Zeit`;
  } catch {
    condition.textContent = lastWeatherTime
      ? `Aktualisierung fehlgeschlagen. Letzter Messwert ${lastWeatherTime} Uhr.`
      : "Wetter gerade nicht verfügbar. Versuche es erneut.";
  } finally {
    clearTimeout(timeout);
    refreshWeather.disabled = false;
    weatherPending = undefined;
  }
}

function activate(channel) {
  if (!channels.has(channel)) channel = "links";
  if (activeChannel === channel) return;
  activeChannel = channel;
  for (const link of links) {
    if (link.dataset.channel === channel) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  for (const screen of screens) screen.hidden = !screen.dataset.screen.split(" ").includes(channel);
  clearInterval(clockTimer);
  audio.pause();
  transmission.replaceChildren();
  if (channel === "links" || channel === "rechts") {
    const frame = document.createElement("iframe");
    frame.src = `./embed.html?slot=kirabridge-${channel}`;
    frame.title = `KiraBridge Showbox ${channel}`;
    transmission.append(frame);
  }
  if (channel === "uhr") {
    showClock();
    clockTimer = setInterval(showClock, 1000);
  }
  if (channel === "wetter" && temperature.textContent === "–") loadWeather();
}

function channelFromLocation() {
  return new URLSearchParams(location.search).get("beitrag");
}

for (const link of links) {
  link.addEventListener("click", event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.dataset.channel === activeChannel) return;
    history.pushState(null, "", link.href);
    activate(link.dataset.channel);
  });
}

window.addEventListener("popstate", () => activate(channelFromLocation()));
refreshWeather.addEventListener("click", loadWeather);

track.addEventListener("change", () => {
  const file = track.files[0];
  if (!file) return;
  if (!/\.mp3$/i.test(file.name) || !file.size) {
    trackStatus.textContent = "Wähle eine MP3-Datei mit Inhalt.";
    return;
  }
  audio.pause();
  if (trackUrl) URL.revokeObjectURL(trackUrl);
  trackUrl = URL.createObjectURL(file);
  audio.src = trackUrl;
  audio.hidden = false;
  trackStatus.textContent = file.name;
});

audio.addEventListener("error", () => { trackStatus.textContent = "Diese MP3 lässt sich nicht abspielen."; });
audio.addEventListener("playing", () => music.classList.add("playing"));
for (const event of ["pause", "ended", "error"]) audio.addEventListener(event, () => music.classList.remove("playing"));
window.addEventListener("pagehide", event => {
  if (!event.persisted && trackUrl) URL.revokeObjectURL(trackUrl);
});
activate(channelFromLocation());
