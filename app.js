// Practice page logic. No data leaves the browser unless a test intercepts the request.
const params = new URLSearchParams(location.search);
const $ = id => document.querySelector(`[data-testid="${id}"]`);

function detectCountry() {
  const fromUrl = (params.get("country") || "").toUpperCase();
  if (/^[A-Z]{2}$/.test(fromUrl)) return { code: fromUrl, source: "url" };
  const region = (navigator.language || "").split("-")[1];
  if (region && /^[A-Za-z]{2}$/.test(region)) return { code: region.toUpperCase(), source: "browser" };
  return { code: "", source: "none" };
}

const geo = detectCountry();
const sourceLabel = { url: "from URL", browser: "from browser language", none: "unknown" }[geo.source];
$("geo-code").textContent = geo.code || "—";
$("geo-source").textContent = sourceLabel;
$("form-country").textContent = geo.code || "—";
$("country-field").value = geo.code;
$("geo-source-field").value = geo.source;
document.body.dataset.country = geo.code;
document.body.dataset.geoSource = geo.source;

// Mini-game, skipped by the cookie formWasShown=true.
const skipGame = document.cookie.split(";").some(c => c.trim() === "formWasShown=true");

function openForm(flow) {
  $("game").hidden = true;
  $("signup").hidden = false;
  $("flow-field").value = flow;
  document.body.dataset.flow = flow;
}

function finishGame() {
  document.cookie = "formWasShown=true; path=/; max-age=86400; SameSite=Lax";
  openForm("game");
}

if (skipGame) {
  openForm("form-only");
} else {
  const grid = $("game-grid");
  const odd = Math.floor(Math.random() * 16);
  for (let i = 0; i < 16; i++) {
    const planet = document.createElement("button");
    planet.type = "button";
    planet.className = "planet" + (i === odd ? " planet--odd" : "");
    planet.setAttribute("aria-label", "Planet " + (i + 1));
    if (i === odd) planet.dataset.testid = "game-odd";
    planet.addEventListener("click", () => {
      if (i === odd) finishGame();
      else $("game-miss").textContent = "Not this one. Look for the slightly lighter planet.";
    });
    grid.append(planet);
  }
  $("game-complete").addEventListener("click", finishGame);
  $("game").hidden = false;
  document.body.dataset.flow = "game-pending";
}

const form = $("signup-form");

// Sign-up runs in the browser: there is no server behind this static page.
// The result screen follows the contract automated checks read: reg-status, reg-user-id,
// reg-login, reg-password, reg-country (and reg-error on the form when input is invalid).
form.addEventListener("submit", event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email || "") || (data.password || "").length < 8) {
    $("reg-error").textContent = "Enter an email and a password of at least 8 characters.";
    return;
  }
  const id = "u-" + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, "0")).join("");
  $("reg-status").textContent = "success";
  $("reg-user-id").textContent = id;
  $("reg-login").textContent = data.email;
  $("reg-password").textContent = data.password;
  $("reg-country").textContent = data.country || "—";
  $("signup").hidden = true;
  $("registration").hidden = false;
  document.body.dataset.flow = "registered";
});
