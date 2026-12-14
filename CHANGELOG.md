# Decision log — Weather Dashboard (Task 1)

## 2026-12-15 — Setup: working branch

- **Did:** Renamed working branch `functional-component_hazardlee` → `functional-components_hazardlee` (local + remote) to match the required `functional-components_{github-account}` naming; old remote branch deleted (it had no commits of its own). PR target: `functional-components`.
- **Options considered:** n/a — naming is fixed by the task's repository requirements.
- **Decision & justification:** Unresolved (not student's call) — no design choice involved.
- **Concepts explained:** —
- **TODO:** —

## 2026-12-15 — Plan: components, state placement, fetching & errors

- **Did:** Agreed the overall plan; no code yet.
  - Components: `App` (holds shared state) → `ErrorBoundary` → `SearchBar` (with units selector), `WeatherCard`, `SavedLocations` → `SavedLocationItem`; small shared `Spinner` / `ErrorMessage`.
  - State placement: input text (and units until submit) local to `SearchBar`; submitted query + current search result/loading/error shared in `App` or a hook; saved locations in a collection persisted via `useLocalStorage`.
  - Fetching: Open-Meteo geocoding → forecast as one chain; fetch functions in an `api/` module (mockable in tests); search effect keyed on the submitted query with `AbortController` cleanup.
  - Errors: expected failures (network, city not found, bad response) → state + readable message; render crashes → `ErrorBoundary` (logged in `componentDidCatch`), test button throws during render.
- **Options considered:** Component split from TASK.md suggestions; per piece of state — local vs shared ("does more than one component need it?"); `useState` vs `useReducer` for the saved list (criteria: consistency of add/remove/refetch updates, expressing per-item `idle → loading → success/error`, testing update logic in isolation); expected errors vs render errors. Reading: `docs/hooks.md` (Basic / Advanced Hooks, `useEffect`), Error Boundary link in `docs/README.md`.
- **Decision & justification:** Components — student's plan: `SavedLocationItem` split out because it "keeps the list simple and makes testing easier". `useReducer` for the saved list — chosen; justification in student's own words still owed (pending).
- **Concepts explained:** Local vs lifted state; why a multi-action collection is the real `useState`/`useReducer` question; effects triggered by state changes rather than events; `AbortController` / ignore-flag for stale responses; expected errors as state vs render errors caught only by an Error Boundary.
- **TODO:** Student to dig in later on: what is persisted to localStorage (and whether `loading` items are reset on reload); duplicate saves — block or allow; per-item refetch trigger (effect reacting to `loading` items vs handler) and duplicate-request prevention; Error Boundary placement/fallback/recovery; testing strategy; custom-hook boundary beyond `useLocalStorage`.

## 2026-12-15 — Decision: state tool for saved locations (revised)

- **Did:** Revised the plan from `useReducer` to `useState` for the saved-locations collection + per-item fetch lifecycle. No code yet.
- **Options considered:** `useState` vs `useReducer`. Criteria: consistency of add/remove/refetch updates, expressing per-item `idle → loading → success/error`, unit-testing update logic in isolation. Reading: `docs/hooks.md` → Basic Hooks (`useState`), Advanced Hooks (`useReducer`).
- **Decision & justification:** `useState` — student: "I'm not that familiar with `useReducer`; I've worked with Redux, but `useReducer` is still new to me", while knowing its main benefit is keeping all update rules in one pure function. Supersedes the pending `useReducer` choice in the previous entry.
- **Concepts explained:** `useReducer` uses the same `(state, action) => newState` reducer pattern as Redux, scoped to a component (no store/middleware).
- **TODO:** With `useState`, decide how the update logic stays pure and unit-testable in isolation (Feature 4/8 requirement).

## 2026-12-15 — Setup: toolchain verified (Feature 1)

- **Did:** Switched to Node 24 (required by `engines` / `.nvmrc`), enabled pnpm 12.4.1 via Corepack, ran `pnpm install` (Husky hooks active: pre-commit = lint + format, pre-push = tests). Verified `pnpm lint`, `pnpm format`, `pnpm test`, `pnpm build` all pass on the starter.
- **Options considered:** n/a — tooling with no design choice.
- **Decision & justification:** Unresolved (not student's call) — no design choice involved.
- **Concepts explained:** —
- **TODO:** —

## 2026-12-15 — Decision: SearchBar submit handling & empty-input validation

- **Did:** Decided how `SearchBar` submits and validates; implementation next (student writes it).
- **Options considered:** `onSubmit` on the form vs `onClick` on the button (criterion: does it also handle Enter?); empty input via native `required` vs a custom check in the handler (criteria: whitespace-only input, control over message wording/styling, cost of writing + testing it).
- **Decision & justification:** `onSubmit` on the form with a `type="submit"` button — student: "button with type submit handles pressing Enter". `preventDefault()` in the handler — student: otherwise the form "will redirect" (full page reload). Custom empty-input check — student: "for more safety, so we can actually control it".
- **Concepts explained:** Implicit form submission on Enter; default form submit reloads the page and wipes React state; `required` treats whitespace-only input as valid and its message isn't controllable.
- **TODO:** Student to implement `SearchBar` (controlled input via `useState`, units `<select>`, `onSearch(city, units)` prop, trimmed-empty check with a message) and send for review.

## 2026-12-15 — SearchBar review: types location, error a11y, type guard

- **Did:** Reviewed the student's `SearchBar` (controlled input + units select via `useState`, `onSubmit` with `preventDefault`, trimmed-empty check with `role="alert"` message, `isUnits` type guard). Agreed follow-ups: move `Units` to a shared types file, link the error to the input, clear the input after a successful search.
- **Options considered:** `Units` exported from the component vs a shared types module (criterion: should a component own a domain type used by `SavedLocation`/API/`WeatherCard`?); error announced once via `role="alert"` vs also tied to the field (`aria-invalid`, `aria-describedby`); keep vs clear input after search; type guard vs `as` cast.
- **Decision & justification:** Shared `types.ts` — student: move it to "different types.ts file". `aria-describedby="city-error"` only while the error is shown — student: "when focus returns to the input, a screen reader reads the error along with the field". Clear input after search — chosen; justification still owed. Type guard over `as` — student: "`is` is stricter than `as`; `as` just works like 'trust me bro'".
- **Concepts explained:** `as` is a compile-time assertion with no runtime check; a type guard checks at runtime and narrows only in the `true` branch, but TS trusts the guard's body (worth a unit test); `aria-invalid` pairs with `aria-describedby`.
- **TODO:** Student to save `src/components/SearchBar.tsx`, apply the three follow-ups, then lint/format check.

## 2026-12-15 — SearchBar follow-ups applied

- **Did:** At the student's request, applied the agreed follow-ups from the SearchBar review: created `src/types.ts` (`Units`, `Status`, `SavedLocation` as given in the spec); `SearchBar` now imports `Units` from it; input gets `aria-invalid` + `aria-describedby="city-error"` only while an error is shown, error `<p>` gets `id="city-error"`; input cleared after a successful `onSearch`. Lint, format, type-check and tests pass.
- **Options considered:** See previous entry (decisions already made there).
- **Decision & justification:** No new decision — implements the student's logged choices. Clear-after-search justification still owed.
- **Concepts explained:** —
- **TODO:** Oxlint warns `max-lines-per-function` (60 > 50) on `SearchBar` — student to decide whether to split (e.g. a `UnitsSelect`) or accept. Render `SearchBar` in `App` and decide what `onSearch` triggers.

## 2026-12-15 — SearchBar: explain-back & clear-after-search reason

- **Did:** Closed the owed justification and checked understanding of the aria attributes.
- **Options considered:** Keep vs clear input after search (from the SearchBar review).
- **Decision & justification:** Clear input after search — student: "the result card already shows the city name, so the input doesn't need to". (Resolves the "justification still owed" in the two previous entries.)
- **Concepts explained:** Student explained why `aria-describedby` is `undefined` when there's no error: "you want the input to have no description link at all — only `undefined` gives you that". Added: React omits an attribute only for `undefined`/`null`; `''` renders an empty attribute and `false` on `aria-*` renders the string `"false"`.
- **TODO:** `max-lines-per-function` warning on `SearchBar` still open. Next: render `SearchBar` in `App`; decide what `onSearch` triggers and how the search fetch effect is structured.

## 2026-12-15 — Decisions: search effect design; api module added

- **Did:** Coach wrote `src/api/openMeteo.ts` (plumbing, at student's request after the decisions below were logged): `geocodeCity(city, signal)` → `GeoLocation`, throws "City … was not found." when there are no results; `fetchCurrentWeather(lat, lon, signal)` → `{ tempC, code, fetchedAt }`, always in °C. Responses parsed as `unknown` and shape-checked (no `any`/casts); `signal` passed to `fetch` so requests can be aborted. Verified against live Open-Meteo responses; lint/format/type-check clean.
- **Options considered:** (1) same-city re-search: refresh vs no-op (`Object.is` on strings vs a new object/request id per submit); (2) search logic inline in `App` vs a `useWeatherSearch` custom hook (criteria: testability, `App` size, honest reuse); (3) `AbortController` vs ignore flag for stale responses; (4) fetch in chosen unit vs always °C + convert on display (the `tempC` field name). Reading: `docs/hooks.md` → `useEffect`, Custom Hooks.
- **Decision & justification:** (1) Refresh — student: "weather changes and the user probably wants fresh data" (student adopted the example phrasing the coach offered as a format illustration). (2) `useWeatherSearch` — student: "much cleaner". (3) `AbortController` — student: "it cancels the old request instead of just ignoring its result, so a stale response can't overwrite a newer one, nothing updates state after unmount, and no requests are wasted." (4) Always °C, convert on display — student: "`tempC` stays accurate for every location, switching units doesn't need a new request, and the conversion is one small pure function that's easy to test."
- **Concepts explained:** Effect dependencies compared with `Object.is` (strings by value, objects by reference); an aborted fetch rejects with `AbortError`, which must not be shown as a failure; a search is two chained requests and both need the signal; parsing API JSON as `unknown` + type guards instead of `any`.
- **TODO:** Student writes `useWeatherSearch` (effect keyed on the query, `AbortController` cleanup, ignore `AbortError`, loading/success/error state). Open: what triggers a re-search of the same city (request id?) and whether a units-only change should refetch now that units don't affect the request. Raw network failures (`TypeError: Failed to fetch`) need mapping to a human-readable message. Student writes the °C→°F pure function. `max-lines-per-function` warning on `SearchBar` still open.

## 2026-12-15 — Decision: useWeatherSearch design

- **Did:** Designed the `useWeatherSearch` hook; implementation next (student writes it).
- **Options considered:** Hook input (separate strings vs a query object vs request id); output shape; what `data` holds (weather only vs location + weather); error mapping (network vs errors that already carry a good message); keep vs clear the previous result while a new search loads. Reading: `docs/hooks.md` → `useEffect`, Custom Hooks.
- **Decision & justification:** Input `query: { city, units } | null` — student: "a new object on each submit re-runs the search, even for the same city"; `null` = nothing searched yet. Output `{ status, data, error }` using `Status`. Effect: return if `query` is null; otherwise `AbortController`, set loading, geocode → weather with the same signal, set success, abort in cleanup; ignore `AbortError`. `data` = `{ name, latitude, longitude, weather }` (card needs the name, Save needs coordinates). Errors: `TypeError` → "Couldn't reach the weather service"; other `Error`s keep their own message (e.g. "City not found"); anything else → "Something went wrong". Clear old result on a new search — student: "simpler, and the card never shows outdated weather next to the spinner".
- **Concepts explained:** `units` travels in the query only to label the result — it doesn't change the request, so changing the select alone doesn't refetch; distinguishing fetch's network `TypeError` from domain errors.
- **TODO:** Student writes `src/hooks/useWeatherSearch.ts` and sends for review.

## 2026-12-15 — useWeatherSearch: derived loading state

- **Did:** Saved the student's `useWeatherSearch` draft (`query: { city, units } | null` → `{ status, data, error }`, `AbortController` cleanup, `AbortError` ignored, `toUserMessage` error mapping). Coach fixed import paths (`../api/openMeteo`, `Weather` from the api module) and moved inline comments to their own lines. Oxlint then reported `react(set-state-in-effect)` on the synchronous "loading" `setState`; at the student's request, coach restructured per the decision below: finished searches stored as `{ query, status, data, error }`, `runSearch` moved out of the hook (also clears the line-count warning). Type-check/lint/format clean; behaviour not yet covered by tests.
- **Options considered:** (A) derive loading during render from "settled result belongs to a different query"; (B) hook owns the query and sets loading from the event via a returned `search()`; (C) "adjust state when a prop changes" during render; (D) disable the rule for the line. Criteria: where the "loading" truth lives and whether it can disagree with the screen; the hook API `App` calls and its testability with `renderHook`; justifying a disabled rule. Reading: react.dev "You Might Not Need an Effect" (Adjusting state when a prop changes; Fetching data), `docs/hooks.md` → `useEffect`.
- **Decision & justification:** (A) — student: "nothing stores it. It's calculated from facts: if the stored result belongs to a different query than the current one, the search is loading."
- **Concepts explained:** Why synchronous `setState` in an effect causes an extra render; effects are for syncing with external systems, while state set later in an async callback is fine; derived state vs stored state.
- **TODO:** `App` must keep `query` in state (a new object only on submit) — an inline object literal would re-run the effect every render. Tests for the hook (`renderHook` + mocked api). `SearchBar` `max-lines-per-function` warning still open.

## 2026-12-15 — Explain-back: query identity and the effect

- **Did:** Checked understanding before wiring `App`.
- **Options considered:** Query as an inline object literal vs held in state and replaced only on submit.
- **Decision & justification:** Hold `query` in `App` state, new object only in `onSearch` — student on the inline literal: "it would never stop loading, and it would keep firing requests. React compares dependencies with `Object.is`, which compares objects by reference, not by contents."
- **Concepts explained:** The render → new object → effect → response → `setSettled` → re-render loop; one reference change per submit is also what makes a same-city re-search refresh.
- **TODO:** Student wires `App` (query state + `SearchBar` + `useWeatherSearch`) and a `WeatherCard` showing loading / error / result with °C→°F display conversion.

## 2026-12-15 — Decisions: temperature formatting & weather-code descriptions

- **Did:** Decided the display helpers; student asked the coach to write `App`, `WeatherCard` and the helpers — coach declined (core Feature 2/3 work) and gave signatures + build order instead. Student to implement.
- **Options considered:** Conversion helper location (`utils/` vs next to the card) and return type (number vs formatted string; criterion: ease of testing); weather code display (raw number vs mapping to words vs later).
- **Decision & justification:** `src/utils/` with a formatted string (e.g. `"52°F"`) — justification still owed. `describeWeatherCode(code)` as a pure lookup over the main WMO groups (0 clear, 1–3 cloudy, 45/48 fog, 51–57 drizzle, 61–67 rain, 71–77 snow, 80–82 showers, 95–99 thunderstorm); unknown codes → "Unknown conditions" — student: "so it never breaks".
- **Concepts explained:** —
- **TODO:** Student writes `utils/weather.ts` (`formatTemperature`, `describeWeatherCode`; decide rounding), then `WeatherCard`, then `App` (query state; units taken from `query`).

## 2026-12-15 — Display helpers written

- **Did:** Student wrote `src/utils/weather.ts`: `describeWeatherCode` (lookup table over WMO codes, fallback "Unknown conditions"), `celsiusToFahrenheit`, `formatTemperature(tempC, units)` rounding with `Math.round` and returning e.g. `"11°C"` / `"52°F"`. Coach saved it and trimmed one header comment at the student's request; type-check and lint clean.
- **Options considered:** Rounding (`Math.round` vs `toFixed`); formatted string vs number (from the previous entry).
- **Decision & justification:** `Math.round` to whole degrees — justification still owed. Formatted string — justification still owed.
- **Concepts explained:** `Math.round(-0.4)` is `-0`, which a template string renders as `"0"` (worth a test case); keeping `celsiusToFahrenheit` separate makes the maths testable apart from formatting.
- **TODO:** Student writes `WeatherCard`, then `App`. Unit tests for the helpers.

## 2026-12-15 — WeatherCard and App wiring (Features 2 & 3 UI)

- **Did:** Student wrote `WeatherCard` (switch on `status`: idle hint, loading, `role="alert"` error, success with name + `formatTemperature` + `describeWeatherCode`; narrows `data` with a null check instead of `!`) and `App` (`query` in `useState`, `SearchBar` → `setQuery({ city, units })`, `useWeatherSearch(query)`, card units from `query?.units ?? 'metric'`). Coach saved them, trimmed comments, fixed the `SearchBar` import path, and swapped `<p role="status">` for `<output>` (Oxlint `jsx-a11y/prefer-tag-over-role`). Type-check, lint, format and build pass; the starter smoke test now fails (see TODO).
- **Options considered:** Formatted string vs number; `Math.round` vs `toFixed`; null-narrowing vs non-null assertion.
- **Decision & justification:** Formatted string — student: "conversion, rounding and the unit symbol live in one tested function, and components only display the result." Whole degrees — student: "weather apps show whole degrees, and a decimal adds no useful information." (Resolves both owed justifications from the previous entry.)
- **Concepts explained:** `<output>` has the implicit ARIA role `status`, so a native element replaces the explicit role (still found by `getByRole('status')`); an unresolved import makes callback parameters fall back to implicit `any`.
- **TODO:** Starter test expects a heading matching "Weather Dashboard" but the heading is now "Weather" — student to decide: rename heading or update the test (pre-push runs tests). Manual check in `pnpm dev`.

## 2026-12-15 — App heading

- **Did:** Renamed the `<h1>` to "Weather Dashboard"; the starter smoke test passes again.
- **Options considered:** Rename the heading vs update the test to match "Weather".
- **Decision & justification:** Rename — student: "sounds better".
- **Concepts explained:** —
- **TODO:** Manual check in `pnpm dev`; real behaviour tests (Feature 8).
