# Orbit Notes · practice landing

A static landing page for practising form automation (Playwright, Cypress and so on). Orbit Notes is a made-up product. The page creates no accounts and has no backend.

## What it does
- Shows a country code in the header. Source, in order: the `?country=XX` query parameter, then the region of `navigator.language`, otherwise `—`.
- Without a cookie the page starts with a mini-game ("find the odd planet", or `Skip the game`). Finishing it sets `formWasShown=true` and opens the form. With that cookie already set, the form opens straight away.
- The sign-up form sends `POST ./api/register` with JSON `{ email, password, country, geoSource, flow }`, where `flow` is `game` (form opened after the game) or `form-only` (opened by the cookie).
- There is no server behind `./api/register`. Without a test that intercepts the request, the page reports that the server is unavailable.
- When a test answers the request, the page shows the response in `output[data-testid="result"]`:

| Response | `data-state` | Text |
| --- | --- | --- |
| `201 { id, country }` | `ok` | `Signed up · <id> · country <country>` |
| `422` | `reject` | `Sign-up rejected` |
| no answer within 1.5 s | `timeout` | `Sign-up timed out` |
| anything else | `unavailable` | `Sign-up server unavailable: …` |

Stable selectors: `data-testid` = `geo-code`, `geo-source`, `game`, `game-odd`, `game-complete`, `signup`, `email`, `password`, `submit`, `result`.

## Playwright example
```ts
// Skip the mini-game the same way a returning visitor would.
await page.context().addCookies([{ name: "formWasShown", value: "true", url: "https://hotyanovicha.github.io/promo-qa-practice-landing/" }]);
await page.route("**/api/register", route => {
  const body = route.request().postDataJSON();
  return route.fulfill({ status: 201, json: { id: "demo-1", country: body.country } });
});
await page.goto("https://hotyanovicha.github.io/promo-qa-practice-landing/?country=DE");
await page.getByTestId("email").fill("test@example.invalid");
await page.getByTestId("password").fill("practice-123");
await page.getByTestId("submit").click();
await expect(page.getByTestId("result")).toHaveText("Signed up · demo-1 · country DE");
```

## Run locally
```bash
python3 -m http.server 8000
```
Then open http://localhost:8000/?country=DE.

MIT licence.
