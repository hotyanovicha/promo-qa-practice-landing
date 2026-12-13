// Practice page logic. No data leaves the browser unless a test intercepts the request.
const params = new URLSearchParams(location.search);

function detectCountry() {
  const fromUrl = (params.get("country") || "").toUpperCase();
  if (/^[A-Z]{2}$/.test(fromUrl)) return { code: fromUrl, source: "url" };
  const region = (navigator.language || "").split("-")[1];
  if (region && /^[A-Za-z]{2}$/.test(region)) return { code: region.toUpperCase(), source: "browser" };
  return { code: "", source: "none" };
}

const geo = detectCountry();
const sourceLabel = { url: "from URL", browser: "from browser language", none: "unknown" }[geo.source];
const $ = id => document.querySelector(`[data-testid="${id}"]`);

$("geo-code").textContent = geo.code || "—";
$("geo-source").textContent = sourceLabel;
$("form-country").textContent = geo.code || "—";
$("country-field").value = geo.code;
$("geo-source-field").value = geo.source;
document.body.dataset.country = geo.code;
document.body.dataset.geoSource = geo.source;

const form = $("signup-form");
const result = $("result");

function show(state, text, extra = {}) {
  result.dataset.state = state;
  for (const [key, value] of Object.entries(extra)) result.dataset[key] = value;
  result.textContent = text;
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (!/^[^@\s]+@[^@\s]+$/.test(data.email || "") || (data.password || "").length < 8) {
    show("invalid", "Enter an email and a password of at least 8 characters.");
    return;
  }
  const button = $("submit");
  button.disabled = true;
  const signal = AbortSignal.timeout(1500);
  try {
    const response = await fetch("./api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: data.email, password: data.password,
        country: data.country, geoSource: data.geoSource,
      }),
      signal,
    });
    const body = await response.json().catch(() => ({}));
    if (response.status === 201 && body.id) {
      show("ok", `Signed up · ${body.id} · country ${body.country || "—"}`, { id: body.id, country: body.country || "" });
    } else if (response.status === 422) {
      show("reject", "Sign-up rejected");
    } else {
      show("unavailable", "Sign-up server unavailable: this is a static practice page.");
    }
  } catch {
    show(signal.aborted ? "timeout" : "unavailable",
      signal.aborted ? "Sign-up timed out" : "Sign-up server unavailable: this is a static practice page.");
  } finally {
    button.disabled = false;
  }
});
