# Decision log — Weather Dashboard (Task 1)

## 2026-12-08 — Planning: Error Boundary placement

- **Did:** Planning only, no code. Student began sketching the structure: `App` is the main component, wraps everything in an Error Boundary and sets the grid (two columns on desktop, one on mobile).
- **Options considered:** One shared boundary; separate boundaries around independent screen areas; an outer boundary plus inner ones. Criteria: what stays usable if one saved card crashes, how the user recovers, where the test button sits, whether errors in `App` itself are caught. Reading: `docs/README.md` → Error Boundary link.
- **Decision & justification:** Deferred by student — revisit at the Error Boundary stage (Feature 7).
- **Concepts explained:** None yet.
- **TODO:** Decide boundary placement, fallback and recovery.

## 2026-12-08 — Planning: component structure (draft)

- **Did:** Planning only, no code. Student drafted the components with their data and callbacks: `App` (layout; holds query, units, current search result and status, saved list, runs fetch effects), `SearchBar` (with `UnitToggle` and the test-error button), `WeatherCard` (current result, loading, error, "nothing searched yet", save button), `SavedLocations` with `SavedLocationItem` (refetch/remove) and `EmptySavedState`.
- **Options considered:** No alternatives presented; the draft is the student's own.
- **Decision & justification:** Unresolved (not student's call) — justification not asked yet; the draft is still under review.
- **Concepts explained:** Error Boundaries do not catch errors thrown in event handlers.
- **TODO:** Settle review questions (typed vs submitted query, units change after a search, test-error button, "already saved" check). State tool (`useState` vs `useReducer`) not discussed yet.

## 2026-12-08 — Planning: weather API

- **Did:** No code. Student tried the requests by hand and shared a real forecast response.
- **Options considered:** Open-Meteo, another key-free public API, or a small local mock. Criteria: whether a key is needed, search by city name, `metric`/`imperial` support, clear documentation. Reading: Open-Meteo Geocoding and Forecast API docs.
- **Decision & justification:** Open-Meteo — no API key to store, and the student has already figured out how to build the first requests.
- **Concepts explained:** A search is two requests (geocoding gives coordinates, forecast gives weather); forecast coordinates are snapped to the model grid.
- **TODO:** Add the weather code variable; decide the meaning of `fetchedAt`; check imperial units and decide what `tempC` holds; handle "city not found".

## 2026-12-08 — Planning: several cities match the search

- **Did:** No code. Student inspected a geocoding response for "Springfield" and noticed the results differ mostly by the `admin` fields.
- **Options considered:** Take the first result, or show a list for the user to pick from. Criteria: whether the user knows which city they see, what extra state/component and intermediate screen the list needs, extra work and tests. Reading: Open-Meteo Geocoding API docs (`count`, response format).
- **Decision & justification:** Show a list to choose from — so the user understands which city's weather they are looking at. Helpful fields: `name`, `country`, `admin1`, `admin2`, `id`.
- **Concepts explained:** The geocoding response is an array whose maximum length is set by `count`.
- **TODO:** Place the list in the component structure and state; handle zero and one match; account for fields missing in some results.

## 2026-12-08 — Planning: candidate list, search flow, duplicates

- **Did:** No code. Student described the flow: Search sends only the geocoding request; the user picks a candidate; only then the forecast is requested. New data: candidates, search status, search error, optionally the selected candidate. No matches → "No matching location found", the query stays editable.
- **Options considered:** For a single match: request weather at once, or show one row to select. Candidate list: own `LocationCandidates` component or a block inside `SearchBar` (still open).
- **Decision & justification:** One match is still shown as a row to select — it is more predictable. Saved locations are identified by `String(candidate.id)`, not by name, because different cities can share a name.
- **Concepts explained:** None new.
- **TODO:** Place the candidate list; treat `admin*`, `country`, `country_code`, `population` as optional (noted by student); decide when units are fixed and how the same city in other units is treated.

## 2026-12-09 — Planning: project structure

- **Did:** No code. Student drafted a layout (`api/`, `types/`, `utils/`, `hooks/`, `state/`, `components/`).
- **Options considered:** Organise by file type, by feature, and a folder per component (combinable with either). Criteria: how many files there will be, how many folders to open to change one thing, where tests and styles live, whether shared types/functions need a clear boundary.
- **Decision & justification:** By file type, with a folder per component. File type — the student has used it before, the project is small, and they don't want to spend time defining feature boundaries. Folder per component — tests and styles sit next to the component, easier to navigate.
- **Concepts explained:** General properties of the by-type and by-feature layouts.
- **TODO:** `state/` in the draft implies `useReducer`, which is not decided yet. `App.tsx` currently lives in `src/` (imported by `main.tsx` and its test). Fix name typos (`useLocalStorage`, `formatTemperature.ts`). Align the `Status` / `RequestStatus` naming. The weather graphic component is optional and goes after the core features.

## 2026-12-09 — Types: `SavedLocation` shape and stored temperature

- **Did:** Student wrote `src/types/weather.ts` (renamed from `.tsx`, no JSX inside) and a mock list of saved locations. After review the weather snapshot is back to the task's field names (`tempC`, `code`, `fetchedAt: number`); `weather` and `error` are optional again; `region` and `country` (from geocoding `admin1` and `country`) and optional `windSpeed` are extra fields. Mock data still follows the old shape and needs updating.
- **Options considered:** Keep own shape vs follow the fixed shape from Feature 4; store temperature in the location's units vs always in Celsius; store a text description vs compute it from the code. Criteria: the fixed shape in the task, stale data in `localStorage`, serialising and comparing timestamps.
- **Decision & justification:** Temperature is stored in °C as Open-Meteo returns it, `units` is only a display setting and °F is computed at render time. `fetchedAt` is a millisecond timestamp — easier to serialise, compare and format. No stored `description`: the code is enough, the text is computed from a lookup at render time. Saved for the card: `id` (string), `name`, `region`, `country`, `latitude`, `longitude`.
- **Concepts explained:** Fields of the stored object are fixed by the task; extra fields are allowed.
- **TODO:** Update mock data to the current types. Decide whether `windSpeed` stays and in which unit. Write the pure conversion and weather-code description functions (candidates for unit tests).

## 2026-12-09 — Types: wind speed

- **Did:** Student renamed the optional wind field to `windSpeedKmh` and updated the mock data to the current types.
- **Options considered:** Drop the field, or keep it and store it in the location's units or always in one unit (same question as for temperature).
- **Decision & justification:** Kept as `windSpeedKmh?: number`, always stored in km/h as Open-Meteo returns it; converted to mph at render time when `units === 'imperial'`, same as `tempC`. The student needs wind speed for the state priority of the weather graphic (wind / storm) and for details in the main card.
- **Concepts explained:** None new.
- **TODO:** Decide where the conversion helpers live; keep the optional graphic component after the core features.

## 2026-12-10 — `SavedLocationItem`: headings and status design

- **Did:** Student started `SavedLocationItem` (heading with name and coordinates, formatting helpers in `utils/weatherFormat.ts`, own CSS) and showed the list in `App` with `key={location.id}` on the `<li>`.
- **Options considered:** Not presented as options; the student described the design herself. Review pointed out heading hierarchy, a file name typo and unused leftovers.
- **Decision & justification:** Headings: `h1` for the dashboard, `h2` "Saved locations" for the block, `h3` for each location name. `Heading` stays a separate component — a separate block for readability, and later metrics, errors and buttons will be separate blocks too, easy to extract later. Statuses: `idle` shows the cached weather (or `--` and OFFLINE without a snapshot); `loading` keeps old data (or `--`), shows SYNCING and disables the buttons; `success` shows temperature in °C/°F, the code description and wind; `error` shows OFFLINE if there is no valid snapshot and the error text with `role="alert"`, buttons enabled.
- **Concepts explained:** `key` on the outermost element returned from `map`.
- **TODO:** Rule for `error` with an existing snapshot; what status an item gets after loading from `localStorage`; whether Remove is disabled while loading; rename `SavedLoactionItem.tsx`; `useState` in `App` is only a placeholder for mocks, the state-tool decision is still open.

## 2026-12-10 — `SavedLocations` list component

- **Did:** Student wrote `SavedLocations` (empty state, grid list, one column on mobile) and moved the list out of `App`; renamed the item file to `SavedLocationItem.tsx`, applied the title class and added `data-status`. `build`, `lint`, `format` and `test` pass.
- **Options considered:** Not presented; reviewed the student's code.
- **Decision & justification:** Unresolved (not student's call) — no justification asked yet for keeping the empty state inline instead of the planned `EmptySavedState` component.
- **Concepts explained:** None new.
- **TODO:** Add the planned `h2` "Saved locations"; check the semantics of `<output>` for the empty state; align the props type name; remove the commented-out import in `App`.

## 2026-12-10 — `SavedLocations`: heading, `useId`, empty state

- **Did:** Student added a visible `h2` linked to the section with `useId` and `aria-labelledby`, replaced `<output>` with `<p>`, removed the leftover export and commented import. Lint, type check and tests pass; format check flags `SavedLocations.tsx`.
- **Options considered:** `<output>` vs another element for a static hint; empty state inline vs a separate `EmptySavedState` component.
- **Decision & justification:** `<p>` — `output` is for results of calculations or user actions, this is a static message, not a live notification. Empty state stays inside `SavedLocations` while it is one short line with no logic or state of its own. `h2` with an id to link the section to its heading.
- **Concepts explained:** What a hook is and the top-level rule; `useId` gives a stable id tied to a component's place in the tree, while `key` must come from the data.
- **TODO:** Run `pnpm format:fix`; style the heading class or remove it.

## 2026-12-10 — First component test: empty `SavedLocations`

- **Did:** Student wrote a test for the empty state: finds the `h2` by role and level, the message by text, and asserts there is no list. Tests pass; lint and type check fail on the not-yet-used `baseLocations`, lint also warns about the missing `u` regex flag.
- **Options considered:** `getBy` / `queryBy` / `findBy` queries; searching by role or by visible text.
- **Decision & justification:** Unresolved (not student's call) — reason for these assertions not asked yet.
- **Concepts explained:** React Testing Library query families; asserting absence with `queryBy`.
- **TODO:** Second scenario (list with cities); fix lint and type errors; overall test strategy is still open.

## 2026-12-10 — Second component test: list with saved locations

- **Did:** Student confirmed the first test can fail, added the `u` flag there, and wrote a second test: two list items and both location headings are visible. 3 tests and the type check pass; one lint warning (`u` flag) and a format issue remain.
- **Options considered:** Not presented; reviewed the student's test.
- **Decision & justification:** `queryByRole` for the absent list — `getByRole` would throw when nothing is found, while here the element must not be found; `queryByRole` returns `null`, so `.not.toBeInTheDocument()` works.
- **Concepts explained:** The regex `u` flag.
- **TODO:** Done the same day: the student added the assertion that the empty message is absent when there are cities and fixed the lint warning and format; tests, lint, format and type check pass.

## 2026-12-10 — Weather formatting helpers

- **Did:** Student added pure helpers to `utils/weatherFormat.ts`: weather-code lookup with a fallback, temperature and wind-speed conversion, and formatting with unit labels.
- **Options considered:** Not presented; the student wrote the functions from the earlier questions (inputs, outputs, where to round, unknown code).
- **Decision & justification:** Conversion (returns a number) is separate from formatting (returns a string); rounding only at display; unknown code shows `Weather code N`. `toDisplayTemperature` returns a plain number in the needed units for calculations or graphics, `formatTemperature` turns it into a ready string with the degree sign and scale for the screen.
- **Tests (same day):** Student wrote unit tests for `formatCoordinates`, `formatLocationHeader` and `getWeatherDescription` (known and unknown code); the missing weather codes were added. Temperature and wind helpers are not tested yet. 7 tests, lint, format and type check pass.
- **Tests (later):** Student added temperature tests (metric, imperial with rounding, `toBeCloseTo` for unrounded values) and the region-without-country case. 9 tests pass; coverage 82.35% statements, 71.42% branches, above the thresholds. Wind helpers are not tested yet.
- **Tests (edge cases):** Student added zero, negative temperatures and the -40 point. 10 tests pass; coverage is unchanged because the same lines were already run. Lint now warns that the outer `describe` callback exceeds 50 lines.
- **Understanding (student's words):** Coverage did not grow because those lines, branches and functions were already run by earlier tests; the new checks add scenarios and edge values. They were still worth writing: high coverage does not guarantee reliability — code can be 100% covered and still have a bug with negative numbers, rounding or boundary values.
- **Tests (wind):** Student added wind tests for both units and rounding in both directions, and split the tests into several top-level `describe` blocks, which cleared the lint warning. Chosen over `it.each` and separate files because the helpers are small and belong to one module, the cases have different logic and expectations so `it.each` would confuse, and separate files would be extra noise. 12 tests pass plus one empty `it` left as todo; coverage 100% on all metrics; lint, format and type check pass.
- **Concepts explained:** None new.
- **TODO:** Compare the code lookup with the Open-Meteo table; unit tests for the helpers; handle a missing `windSpeedKmh` in the component; run `pnpm format:fix`.

## 2026-12-10 — `SavedLocationItem`: weather metrics block

- **Did:** Student added a `Metrics` sub-component: temperature (or `--`), description with wind speed, and the error with `role="alert"` when `status === 'error'`, using the helpers from `utils`. Tests and type check pass; lint has negated-condition warnings and the format check fails on this file.
- **Options considered:** For `error` with an old snapshot: old data plus error, error only, or old data marked as stale. For missing wind: a dash, or no wind part.
- **Decision & justification:** In the code, old data stays next to the error, and a missing wind speed is simply omitted. Old weather stays on the card on error to give the user useful information, together with a message that the data was not updated. A missing wind speed shows no wind line, because a value that did not arrive is not zero; leaving the line out avoids a false reading and does not clutter the card with dashes. The description and wind are now two independent blocks instead of one negated ternary.
- **Follow-up decision (student's words):** Freshness of the data must be guaranteed by the card itself (a mark / the time from `fetchedAt`); the error text only describes the failure. Not implemented yet; no mock covers `error` with a snapshot yet.
- **Implementation (later):** Student added a `Cached · <time>` mark shown only when `status === 'error'` and a snapshot exists, `formatUpdatedTime` in `utils`, a fallback message for an empty error, screen-reader text instead of the bare `--`, an `sr-only` class, wind styling, and mocks for stale error, empty error and missing wind. `Metrics` now receives the `weather` object. Tests, lint, format and type check pass. Reason for showing the mark only on error and for the time format: not given yet.
- **Understanding (student's words, `isStale`):** `isStale={isError}` currently duplicates the same condition and also needs `weather` to be meaningful, so passing `error` to `Metrics` is enough and staleness can be derived as `Boolean(weather && error)`. A separate `isStale` would become its own concept only if data could be outdated by age without an error.
- **Done:** Student removed the `isStale` prop (derived inside `Metrics`), removed the commented-out class, added `<time dateTime>` and switched to `toLocaleTimeString`. 12 tests, lint, format and type check pass.
- **Narrowing:** `Boolean(weather && error)` lost the link to `weather` (TS error "possibly undefined"). Student chose to rewrite `isStale` so TypeScript can see the check (`weather && error`) and dropped the extra `weather &&` in the markup; type check passes. Explained: narrowing through a `const` condition. Student's own reason: not given yet. Final form: `weather !== undefined && error !== undefined`, a real boolean that still narrows `weather`; all checks pass.
- **Decision (stale mark, student's words):** `Cached` appears only on error, to avoid noise in the normal case: after a successful update the data is current, and a permanent mark could make the user think the weather is broken or outdated.
- **Decision (time format, student's words):** Only `HH:MM` would mislead for yesterday's snapshot (`Cached · 21:15` looks like today). Short time is enough for today; for another day add the date or a calendar label (e.g. `Yesterday, 21:15` or `Dec 9, 21:15`); `<time dateTime>` keeps the full ISO timestamp. Not implemented yet.
- **Implemented (later):** `formatUpdatedTime(fetchedAt, now = Date.now())` compares calendar dates: time only for the same day, otherwise `<month> <day>, <time>`. Tests, lint and type check pass; the format check fails on `weatherFormat.ts`; the new function's other-day branch has no test, and the output depends on the machine locale (`[]`).
- **Concepts explained:** Narrowing through a `const` condition; `<time dateTime>` next to the readable text.
- **TODO:** OFFLINE marker from the status design; loading indicator; Refetch/Remove buttons; tests for `SavedLocationItem`.

## 2026-12-13 — `formatUpdatedTime`: locale, time in tests, year

- **Did:** Student switched the formatting to a fixed `en-GB` locale and added the year when it differs from the current year. Five tests with local-time dates passed as numbers via `getTime()`: same day, after midnight (10 minutes apart), same day and month of another year, same day number of another month, and a year change 20 minutes apart. A mock card `hamburg-stale-two-days` (snapshot 48 hours old) was checked in the browser: `Cached · 11 Dec, 16:04` with the error below. 17 tests, lint, format and type check pass.
- **Options considered:** Time in tests: pass `now` as a parameter, or replace the clock with fake timers (`vi.setSystemTime`). Locale: fixed in the function, a parameter, or the machine locale with locale-independent assertions (`/options`; checked that `[]` localises month names, order and the 12/24-hour clock).
- **Decision & justification (time in tests, student's words):** Since `now` can be passed in, there is no need to replace the clock; the test passes its own `now` built from `new Date(...)` in local time.
- **Decision & justification (locale, student's words):** Set the locale inside the function, British (`en-GB`), because the interface is in English.
- **Decision & justification (year, student's words):** Show the year whenever it differs from the current year. The rule is unambiguous and needs no extra threshold with separate tests. Without the year, a snapshot from a year ago would look recent, and the user could take old weather for fresh. Noted: with this rule a snapshot from 31 Dec 23:50 seen on 1 Jan 00:10 also shows the year; a test covers it.
- **Concepts explained:** Controlling time in tests: passing `now` as a parameter vs fake timers; local `new Date(y, m, d, h, min)` vs a UTC string with `Z`; the machine locale changes names, order and clock format; coverage does not prove the other-day branch is asserted.
- **Skills used:** /explain, /options
- **TODO:** Look at the card with an old snapshot from the user's side (the `Cached` mark is small; whether it needs a stronger visual distinction is the student's call); tests for `SavedLocationItem`.

## 2026-12-13 — Weather categories and description badge

- **Did:** Student added `WeatherCategory` (`sunny`, `cloudy`, `fog`, `rain`, `snow`, `storm`) to the types and `getWeatherCategory(code)` to `utils/weatherFormat.ts` (unknown code falls back to `cloudy`), with two tests (one code per category plus a border case, and the fallback). The separate `[ CATEGORY ]` badge was removed; the weather description itself is now styled as a badge (CSS brackets with empty alt text). Also changed the `SavedLocations` heading text (`Saved locations // Registered Sectors (n)`), card padding and title clamping. 19 tests, 100% coverage, lint and type check pass; the format check fails on one file.
- **Options considered:** Not presented; the student added it on their own.
- **Decision & justification (student's words):** The separate badge was redundant with the description, so the description became the badge and `aria-hidden` is not needed. The six categories and the conversion stay: there are six weather pictures, meant for illustration, not for exact display; `cloudy` is the neutral picture for unknown codes. The heading was changed to match the narrative of the interface.
- **Concepts explained:** None new.
- **TODO:** The category is not used in the UI yet (pictures not added); check how the new heading reads for a screen reader; remove the commented-out CSS line; `pnpm format:fix`.

## 2026-12-13 — Planning: state for the saved-locations collection

- **Did:** No code. Discussed what is needed next (Refetch/Remove buttons depend on where the list lives).
- **Options considered:** `useState` (functional updates in `setLocations`) vs `useReducer` (events through `dispatch`, a pure reducer). Criteria given as questions: how many places change the list, what happens to a `loading` item that is removed before its response arrives, how to test the update logic without rendering, what the item receives through props. Reading: `docs/hooks.md` (basic and advanced hooks).
- **Student's analysis:** Events: save a location (card added as `idle` or `loading`); remove; start a refetch (status `loading`, old weather stays); response arrived (weather replaced, status `success`, error cleared); no response (status `error`, message stored, old weather stays); switch units; load from `localStorage` (`loading` becomes `idle`). Places that change the list: refresh and remove buttons, the network callback, saving from search, the units toggle. A late response for a removed card finds nothing when updating by `id` in either option; two quick refetches are not a reducer concern and need an `AbortController`. The reducer is tested by passing a state and an action and comparing the result; with `useState` the rules are scattered across handlers and need rendering to test. Reading only the final state loses whether an error is the first or a repeat one and what exactly was removed.
- **Decision & justification (student's words):** `useReducer` for the collection. Loading and error must not erase the old weather while success must clear the error; with these rules written in different places they are easy to desynchronise, so they go into one reducer.
- **Decision (card props, student's words):** `SavedLocationItem` receives two ready functions `onRefetch(id)` and `onRemove(id)` and does not know about `dispatch`; the parent already holds the whole object, so the id is enough.
- **Decision (buttons, student's words):** `aria-label` is `Remove ${name}` / `Refetch ${name}` with visible text `[ REMOVE ]`; `type="button"` so a button inside a form does not submit it; Refetch is `disabled` while the status is `loading` so a second request is not started on top of the first.
- **Concepts explained:** `useState` vs `useReducer`: replacing a value vs describing an event, a pure reducer, common mistakes (mutating state, side effects in a reducer, repeated `setX(x + 1)`), with a shopping-cart example.
- **Skills used:** /options, /explain
- **TODO:** Define the action types and the reducer with unit tests (student writes); Refetch/Remove buttons and tests; `SavedLocationItem` tests; open: units per card or global, the `AbortController`/stale-response rule for refetch, where the reducer lives, `useLocalStorage`.

## 2026-12-13 — `SavedLocationItem`: Refetch and Remove buttons

- **Did:** Student added an `Actions` footer to `SavedLocationItem` with two `type="button"` buttons calling `onRefetch(id)` and `onRemove(id)`; Refetch is `disabled` and reads `Refetching` while the status is `loading`. The callbacks are passed down from `SavedLocations`; `App.tsx` passes empty placeholder functions for now. CSS: bracket decoration with empty alt text, dashed disabled style. 19 tests pass; lint warns about `undefined` in the placeholders; `tsc` fails because the existing `SavedLocations` tests do not pass the new required props; format check fails on one file; the buttons have no tests yet.
- **Options considered:** Decided earlier (see the state planning entry): callbacks receive only the `id`, `aria-label` with the location name, `type="button"`, `disabled` while loading.
- **Decision & justification:** As logged earlier. Student's own deviation: the accessible name uses the full header text (`Remove Berlin // State of Berlin, Germany`) instead of `Remove ${name}`; reason not given yet.
- **Decision (accessible name, student's words):** The name has to tell apart cards for the same city (two Berlins in the mocks), so the name alone is not enough, but the `//` separators must not reach the name: the label is built separately from the visible heading as `name, region, country` (`Remove Berlin, State of Berlin, Germany`).
- **Decision (focus, student's words):** `disabled` on Refetch is a real problem because the focused button loses keyboard focus when a card enters `loading`; the button stays focusable and gets `aria-disabled="true"`, the click handler ignores clicks while loading, and the styles follow `[aria-disabled='true']`.
- **Done (later):** Student fixed the test props (`vi.fn()`), replaced the placeholder functions in `App.tsx` with a named `noop`, and added a test in `SavedLocations` that clicking Remove on one card and Refetch on another calls the callbacks with the matching ids. 20 tests, lint and type check pass; format check fails on `App.tsx`; coverage 100% statements, 97.87% branches (the `isLoading` guard in the Refetch click handler has no test).
- **Concepts explained:** None new.
- **TODO:** Tests in a separate `SavedLocationItem` test file: while loading Refetch is named `Refetching`, has `aria-disabled` and does not call the callback; Remove stays active; real handlers come with the reducer.

## 2026-12-13 — Planning: weather pictures (`BrickIcon`)

- **Did:** No code yet. Student plans a visual component `BrickIcon` that shows one of six SVG pictures by weather category.
- **Options considered:** SVG as an imported file used through `<img>`, as an inline React component, or as a sprite with `<use>`. Criteria: whether the picture must be recoloured from CSS, how to check in a test that the right picture is chosen, how much code each option adds. Reading: the Vite documentation on static assets.
- **Decision & justification:** Import each SVG as a file (`import cloudy from '…/cloudy.svg'`) and render it with `<img>`. Reason (student's words): the pictures do not need to be recoloured from CSS. Decorative picture: `alt=""`, because the meaning is already in the text description (student's words).
- **Concepts explained:** None new.
- **TODO:** What the component takes (`category` or `code`); what is drawn for an unknown category; where the folder lives; a test that each category maps to its picture.

## 2026-12-14 — `BrickIcon` and the picture kind

- **Did:** Student added `BrickIcon` (`<img alt="" data-brick={kind}>`, file imports collected in a `Record<BrickKind, string>`), seven SVG files in `src/assets/bricks/` (six categories plus `offline`), the type `BrickKind = WeatherCategory | 'offline'`, `getBrickKind(weather, status)` in `utils/weatherFormat.ts`, and placed the icon in the top corner of `SavedLocationItem`. Two mocks got other weather codes (71, 95) to show different pictures. 20 tests, lint and type check pass; the format check fails on three files; `getBrickKind` and `BrickIcon` have no tests.
- **Options considered:** Decided in the previous planning entry (files through `<img>`, decorative `alt=""`).
- **Decision & justification:** Rule in the code: with a snapshot, show the category of its code (also when the card is in `error` or `loading`); without a snapshot, `offline` for `error` and the neutral `cloudy` otherwise. Reason (student's words): a stale snapshot is already marked with `Cached` and the time, so the user understands the value is old; `cloudy` is a deliberately neutral brick drawn to fit anywhere, it does not claim a specific weather.
- **Done (later):** Student moved the `.brick-icon` styles next to the component and ran the formatter.
- **Concepts explained:** None new.
- **TODO:** Tests for `getBrickKind` (all four situations) and for `BrickIcon` (picture chosen per kind).

## 2026-12-14 — Offline label and `getBrickKind` tests

- **Did:** Student added tests for `getBrickKind` (snapshot present with success and error, error without snapshot, `idle` and `loading` without snapshot) and changed `Metrics` so the description line is always shown: the weather description when there is a snapshot, `Offline` (own modifier class) for an error without a snapshot, `Awaiting reading` otherwise. Also added `data-stale` on the card. 23 tests, lint, format and type check pass; coverage 100% statements, 98.38% branches; `BrickIcon` and the new labels have no tests yet.
- **Options considered:** Not presented; this comes from the student's earlier status design (an OFFLINE marker).
- **Decision & justification:** Not given yet — why `Awaiting reading` for `idle` and `loading` without a snapshot, why the marker is a text label and not only a picture.
- **Concepts explained:** None new.
- **TODO:** Tests for `BrickIcon` and for the card states (`Offline`, `Awaiting reading`, stale); `isStale` is now computed twice (card and `Metrics`); the guard branch in the Refetch handler is still untested; commit.

## 2026-12-14 — Planning: order of the remaining work

- **Did:** No code. Student mapped the remaining work against the points in `docs/TASK.md` and chose the order.
- **Options considered:** Order by points and by dependencies (search and fetch feed the list; the reducer ties search, list and buttons; `useLocalStorage` depends on the state shape; the Error Boundary is independent). Reading: `docs/TASK.md`.
- **Decision & justification (student's words):** Next step is the reducer of the saved-locations list: it is a pure function without UI, the decision for it is already made, and search, buttons, `useEffect` and `useLocalStorage` rely on it, so until the state shape and events exist the rest cannot start. Planned events: `added`, `removed`, `refetchStarted`, `fetchSucceeded`, `fetchFailed`, maybe `unitsChanged`. Order: 1 reducer; 2 `weather.ts` fetch layer with tests on mocked `fetch`; 3 `SearchBar` (field, units, loading, error) and the effect that handles `loading`; 4 `useLocalStorage`; 5 Error Boundary and the test-error button `[ DROP BRICK ]`. Deploy right after step 3. Step 3 is the riskiest (cancelling stale responses, no duplicate requests), so it should not be postponed after step 1.
- **Concepts explained:** None new.
- **Skills used:** None.
- **TODO:** Error Boundary placement is still deferred and must be decided before step 5; units per card or global; where the reducer file lives; who provides `fetchedAt` (the action, not the reducer, since the reducer must stay pure).

## 2026-12-14 — Reducer of the saved-locations list (first events)

- **Did:** Student added `src/state/SavedLocationsReducer.ts` with the action type `SavedLocationsAction` and a pure reducer for `added` (ignored when a location with the same `id` already exists, the same state is returned) and `removed` (filter by `id`); `App.tsx` now uses `useReducer` with the mock list as initial state, and Remove dispatches `removed`. Refetch is still a placeholder. The reducer has no tests yet.
- **Options considered:** Decided earlier (`useReducer`, event list and order in the planning entries).
- **Decision & justification:** As logged earlier; duplicates are ignored by `id`.
- **Done (later):** Student renamed the function to `savedLocationsReducer` and wrote four tests in `savedLocationsReducer.test.ts` (add, duplicate `id`, remove, unknown `id` on remove; the first also checks that the input array is unchanged). One test fails: the remove test compares the result with a single object instead of an array. Lint and type check pass; the format check fails on the test file.
- **Done (fixes):** Student fixed the remove assertion (an array is expected) and replaced the duplicate test with a stronger one: an `added` event with an existing `id` but different fields returns the very same state (`toBe`) and keeps the old values. Explained: `toBe` compares the reference (`Object.is`), `toEqual` compares content. 27 tests, lint and type check pass; the format check still fails on the test file.
- **Decision (student's words):** `removed` with an unknown `id` must return the same state, so that nothing is re-rendered without a reason. Rewritten: the result is compared by length and the old array is returned when nothing was removed; the test now uses `toBe(state)`. Lint warns about a declaration inside a `case` block.
- **Concepts explained:** None new.
- **TODO:** Wrap the `removed` case in a block (lint) and format the test file; the other events (`refetchStarted`, `fetchSucceeded`, `fetchFailed`, maybe `unitsChanged`) with tests first; formatter.

## 2026-12-14 — Reducer: fetch lifecycle events

- **Did:** Student added `refetchStarted(id)`, `fetchSucceeded(id, weather)` and `fetchFailed(id, error)` to `savedLocationsReducer`, with a helper `updateItem` that changes one item by `id` and returns the same state when the `id` is unknown (so a late response for a removed card does nothing). `refetchStarted` sets `loading` and clears the error; `fetchSucceeded` sets `success`, replaces the weather and clears the error; `fetchFailed` sets `error` with the message and keeps the old weather. `fetchedAt` arrives inside the `WeatherSnapshot` of the action, so the reducer stays pure. The first part (`added`, `removed`) was committed earlier (`769e19c`, `050c385`). 27 tests, lint and type check pass; the format check fails; the new events have no tests yet.
- **Options considered:** Payload of the events and who provides `fetchedAt` were asked in the planning entries; the student answered in code.
- **Decision & justification (`fetchedAt` in the action, student's words):** The reducer must be pure so it is easy to test: the same actions always give the same result; a `Date.now()` inside would make the result depend on the moment of the call. The time of a response is an effect, a fact known by whoever received the response. For the same reason the reducer does not make network requests.
- **Decision & justification (error cleared on `refetchStarted`, student's words):** Known weak spot. `Cached` is shown when there is a weather and an error, and the alert only when `status === 'error'`, so clearing the error for the duration of a request removes both. Good side: the user does not see a message about the last failure that would contradict the pressed, blocked `Refetching` button. Bad side: the old temperature looks fresh during the request, without the `Cached` mark.
- **Decision (`error: undefined`, student's words):** The key `error` with the value `undefined` stays in the state. Acceptable: `toEqual` does not notice it, `JSON.stringify` for `localStorage` drops it, and the types hold because the field is optional. The only drawback is `toStrictEqual`, which tells the two cases apart.
- **Done (tests):** Student added four tests: `refetchStarted` (loading, old weather kept, error cleared, the other card is the same object), `fetchSucceeded` (weather stored, error cleared), `fetchFailed` (old weather kept, error stored) and an event for a removed card returns the same state. Content is compared with `toEqual`, references with `toBe`. 31 tests, lint and type check pass; the format check fails on two files.
- **Decision (units, student's words):** Units belong to each card and are set once, when the location is added, because `units` is described as per-location, chosen at search time, and the selector next to the Search button applies to that search, not to the whole list. So there is no `unitsChanged` event and the reducer keeps five actions: `added`, `removed`, `refetchStarted`, `fetchSucceeded`, `fetchFailed`. The temperature is stored in Celsius (`tempC`) and converted at display time (`formatTemperature(tempC, units)`), so a change of units needs nothing from the reducer.
- **Concepts explained:** None new.
- **TODO:** Decide how the card should look during a refetch when an old weather exists (the `Cached` mark disappears together with the error); a test that `fetchSucceeded` replaces an older weather; format and commit; next the fetch layer `weather.ts`.

## 2026-12-14 — Planning: API layer contract

- **Did:** No code. Student described the contract of the API layer before writing it.
- **Options considered:** What the functions return in the three outcomes (data, empty, failure); how cancellation is passed; where the response is converted to the app types (asked, options given below the decision).
- **Decision & justification (student's words):** Two functions: `searchLocations(query, signal?)` returns the list of candidates, `fetchCurrentWeather(lat, lon, signal?)` returns a `WeatherSnapshot`. An empty result is a normal outcome, not an error: `[]` (Open-Meteo has no `results` field then); an empty or whitespace query also gives `[]` without a network request. A network or HTTP failure is an `Error` with a readable text; the effect catches it and dispatches `fetchFailed` with `error.message`. No third shape like `{ ok, error }`: `try/catch` in the effect is simpler. Both functions accept an optional `AbortSignal` and pass it to `fetch`; the abort error is rethrown as is, because for the user it is not an error and the effect decides that: in `catch` it checks that the request was aborted and then dispatches nothing.
- **Open (later decided):** Where the conversion of the response to `WeatherSnapshot` lives; decided in the `searchLocations` entry below (inside `fetchCurrentWeather`).
- **Concepts explained:** None new.
- **TODO:** Tests on a mocked `fetch` first (see the `searchLocations` entry).

## 2026-12-14 — `searchLocations` request

- **Did:** Student added `src/api/weather.ts` with the geocoding request: a shared `getJson` helper (network failure becomes a readable `Error`, an aborted request is rethrown as is, a non-OK status becomes `Weather service error (HTTP n)`) and `searchLocations(query, signal?)` returning `SearchedLocation[]` (id as string, region and country optional); an empty or blank query returns `[]` without a request, a response without `results` also gives `[]`. The query string is built with `URLSearchParams`. The forecast URL is declared but not used yet. 31 tests pass; lint reports an unused variable and a warning about a missing `cause`, `tsc` reports the unused constant, the format check fails on two files; the API layer has no tests yet.
- **Options considered:** Contract decided in the planning entry; where the forecast response is converted: options given (inside the request function, a separate pure mapper, at the caller, parse-and-validate then map); chosen below.
- **Decision & justification:** As logged in the contract entry.
- **Done (rework):** Student moved the numbers and texts into named constants (`MAX_SEARCH_RESULTS`, `SEARCH_LANGUAGE`, the two error texts), extracted `toSearchedLocation`, and moved the status check into the `try` of `getJson`: the abort error is rethrown first, a `SyntaxError` (broken JSON) becomes `Unexpected response from the weather service.`, a `TypeError` from `fetch` becomes the network message, any other error (including the HTTP one) is rethrown. Tests still pass (31); lint reports two `prefer-type-error` warnings and one `no-array-callback-reference` warning, `tsc` still reports the unused `FORECAST_URL`, the format check fails on the file; the API layer still has no tests.
- **Done (second rework):** Student split `getJson` into two separate `try` blocks (the `fetch` call and the JSON reading), kept the HTTP check between them outside any `try`, attached the original error as `cause`, rethrows the abort error in both places, replaced `map(toSearchedLocation)` with an arrow function and commented out the unused `FORECAST_URL` until the forecast request exists. Lint, format and type check pass; 31 tests pass. `src/api/weather.ts` has no tests and is not imported by any test, so the coverage report does not count it.
- **Done (forecast):** Student added `fetchCurrentWeather(latitude, longitude, signal?)`: it requests `temperature_2m` and `weather_code`, throws the unexpected-response error when either field is missing, and itself converts the answer to a `WeatherSnapshot` with `fetchedAt: Date.now()` (the time is set where the response is received). The conversion therefore lives inside the request function; the reason is not given yet. Wind speed is not requested, so `windSpeedKmh` is never filled; the units rely on Open-Meteo defaults (Celsius and km/h). Lint, format, type check and the 31 tests pass.
- **Decision & justification (place of the conversion, student's words):** The conversion to our types is done inside `fetchCurrentWeather`, so that the rest of the code (the effect, the reducer, the components) never sees the field names of Open-Meteo, and a change of API would mean editing one file.
- **Decision (units, student's words):** Units are written explicitly in the request (`temperature_unit=celsius`, `wind_speed_unit=kmh`): more reliable than relying on the defaults of the service.
- **Done (wind):** Student added `wind_speed_10m` and the explicit units to the request. The returned snapshot still has no `windSpeedKmh`, so wind is requested but not yet mapped.
- **Done (wind, later):** `wind_speed_10m` is now an optional field of the response and is mapped to `windSpeedKmh` in the snapshot; a missing wind stays `undefined` and does not break the request, in line with the earlier rule that a missing value is not zero. Lint, type check and the 31 tests pass; the format check fails on the file.
- **Decision (`fetchedAt` in the test, student's words):** Keep replacing the clock: `vi.spyOn(Date, 'now').mockReturnValue(…)` fixes the time and `fetchedAt` is checked exactly, `vi.restoreAllMocks()` in `afterEach` restores it. A `now` parameter was passed to `formatUpdatedTime` because that function is called in many places with a different "now"; here it would be a fourth argument after the optional `signal` that complicates the calls for the sake of one test.
- **Concepts explained:** Replacing `fetch` in tests: `vi.stubGlobal` / `vi.spyOn`, a fake response with `ok`, `status` and `json`, restoring after each test, rejected promises with `rejects`.
- **Skills used:** /explain
- **TODO:** Format the file and commit the functions; then write the tests on a mocked `fetch` for both functions and log them in a separate entry (found, empty `results`, blank query without a request, HTTP error, broken JSON, network error, abort; snapshot with and without wind, missing `temperature_2m` or `weather_code`, exact `fetchedAt`, explicit units in the URL).

## 2026-12-14 — API layer tests on a mocked `fetch`

- **Did:** After the commit of the API functions (`86555c7`), student started `src/api/weather.test.ts`: a helper `mockFetch(body, status)` that replaces `fetch` with `vi.stubGlobal` and a real `Response` object, restoring everything in `afterEach` (`unstubAllGlobals`, `restoreAllMocks`), and three happy-path tests for `searchLocations`: found places in the right format, an empty list when the response has no `results` (the body imitates a real answer without that field), and no network call for a blank query. 34 tests, lint and type check pass; the format check fails on the test file; `weather.ts` coverage is 61% statements and 35.7% branches, the failure paths and `fetchCurrentWeather` are not covered yet.
- **Options considered:** `vi.stubGlobal` vs `vi.spyOn(globalThis, 'fetch')`; a hand-made fake object vs a real `Response`; what to assert besides the result. Reading: the Vitest documentation on mocking.

- **Concepts explained:** Replacing `fetch` in tests and restoring it after each test (student's own answer: so the next test does not receive the previous answer; the fake must contain what the tested function reads).
- **Skills used:** /explain
- **Done (URL test):** Student added a test that the request goes to the geocoding address with the trimmed name, `count=5` and `language=en`: the URL is parsed with `new URL` and each parameter is checked separately; the address constant is now exported from `weather.ts` and imported by the test. 35 tests and type check pass; lint warns that the `describe` callback is longer than 50 lines; the format check fails on the test file.
- **Done (error tests):** Student split the tests into three `describe` blocks (results, request, errors), put the address as a literal string in the URL test (so it no longer compares the constant with itself), and added four error tests for `searchLocations`: HTTP 500, network down (`TypeError`), a body that is not JSON, and a cancelled request whose original error is rethrown as is (`rejects.toBe`). 39 tests, lint, format and type check pass; `weather.ts` coverage is 80.6% statements and 64.3% branches; uncovered: the abort rethrow while reading the JSON (line 54) and the whole of `fetchCurrentWeather`.
- **Done (forecast tests, part one):** Student added two tests for `fetchCurrentWeather`: the snapshot in the right format with the time of the answer (`Date.now` fixed with `vi.spyOn`, `fetchedAt` compared exactly) and a missing wind speed that stays `undefined`. 41 tests and type check pass; lint warns about an inline comment; the format check fails on the test file; `weather.ts` coverage is 93.5% statements and 85.7% branches; uncovered: the abort rethrow while reading the JSON (line 54) and the throw for missing fields (line 109).
- **Done (forecast tests, part two):** Student added a test of the request (forecast address, latitude and longitude, explicit `celsius` and `kmh`) and three error tests (HTTP 503, missing weather code, no `current` block at all), and removed the inline comment. 45 tests, lint, format and type check pass; `weather.ts` coverage is 96.8% statements and 92.9% branches; the only uncovered line is the abort rethrow while the JSON is read (line 54).
- **Decision & justification (real `Response`, student's words):** A real `Response` is used in the tests instead of a plain object because it behaves as in the browser: `ok` is computed from the status, `json()` really parses the text and throws a `SyntaxError` on garbage, and there is no need to cast the type with `as unknown as Response`.
- **Done (missing temperature):** Student replaced the single "weather code is missing" test with `it.each` over two cases (missing temperature, missing weather code) with the same expected message, plus a test for a response with no `current` block. Here `it.each` fits the criteria she gave earlier for choosing between `describe` and `it.each` (the cases share the same logic and expectation). 46 tests, lint, format and type check pass; coverage is unchanged (only line 54 is uncovered).
- **TODO:** Check the `current` parameter in the request test (the wind field was once forgotten); a test for an abort that happens while the JSON is read; commit the request and error tests.

## 2026-12-15 — Planning: what triggers the requests (effects)

- **Did:** No code. Student chose how requests are triggered before writing `SearchBar` and the effects.
- **Options considered:** One effect that watches the list (a card in `loading` means "needs a request"); an effect keyed on a separate request state (a submitted search, the id being refreshed); an effect inside each card. Criteria asked: what the effect depends on, what happens when the list changes during a request, one effect or two. Reading: `docs/hooks.md` (`useEffect`) and the official page on synchronizing with effects.
- **Decision & justification (student's words):** Two effects for two different life cycles. (1) A per-card effect: a card in `loading` requests its own weather; dependencies `[id, status, latitude, longitude, dispatch]`; the whole `locations` array must not be a dependency. (2) A search effect that depends on the submitted request `{ query, units }`, a new object on every form submit, which runs the geocoding and then the weather one after the other. Reason: with one effect watching the list, every change of the list would run the cleanup and cancel other cards' requests and then start them again (they are still in `loading`); with an effect in the card the other cards are untouched, and a removed card unmounts and its cleanup cancels its own request. The search and the card have different owners and different moments of start. `SavedLocationItem` stays a "dumb" component (its tests do not change); the effect lives in a thin wrapper `SavedLocationCard` with a hook `useWeatherRequest(location, dispatch)`, and `SavedLocations` renders the wrapper instead of the item.
- **Decision (flow, student's words):** The earlier decision stands (the description of the search effect contradicted it): Submit starts only the search for cities, the search effect ends with the list of candidates, the units are taken from the submitted request, and the forecast is requested by a separate effect after a candidate is chosen. Choosing a candidate shows a block of the current result with its own forecast request and a Save button, which is closer to the wording of the task ("add the current result"). The card effect depends only on the card's id, coordinates and status, so changes of the list do not restart other requests, and a removed card cancels its own request when it unmounts.
- **Decision & justification (stale responses, student's words):** Both at once: an `AbortController` in the effect cleanup plus a check of `signal.aborted` before every `dispatch`. Cancelling saves the network and stops the request; the check closes the short gap when the answer has already arrived but `dispatch` has not been called yet, which cancelling alone cannot cover. For a card a second click changes nothing: the status is already `loading`, the effect does not restart, there is one request. For the search a new submit changes the "submitted request", and the cleanup cancels the old request before the new one starts. Second line of defence (student's words): the reducer ignores an `id` that is not in the list, so a late answer for a removed card changes nothing.
- **Decision (abort in the effect, student's words):** `fetchFailed` is dispatched only when the request was not cancelled; a cancel is not an error for the user, so nothing is dispatched.
- **Decision (one hook, Save, StrictMode, student's words):** One hook `useWeatherRequest` serves both the card and the block of the current result. `Save` adds the place with the ready weather in the status `success`, so there is no extra request. `StrictMode`: in development the effect runs twice, two requests in the network are expected.
- **Concepts explained:** `useEffect` (synchronising with something outside React after a render) vs `useReducer` (describing how state changes): different problems that are often used together; a timer example.
- **Skills used:** /explain
- **TODO:** Check that the first request of a `StrictMode` double run is the cancelled one; decide whether `refetchStarted` on a card that is already `loading` should return the same state.

## 2026-12-15 — The hook `useWeatherRequest`

- **Did:** Student wrote `src/hooks/useWeatherRequest.ts`: `loadWeather` (request, `signal.aborted` check before every `dispatch`, `fetchSucceeded` / `fetchFailed`) and the effect with an `AbortController` in the cleanup; dependencies `[id, latitude, longitude, isLoading, dispatch]` (`isLoading` as a boolean instead of `status`). The hook was written before its tests, against the plan. Checks at that moment: format fails on three files, `tsc` fails in `SavedLocations.test.tsx` (the prop `onRefetch` was removed while the wrapper is being introduced).
- **Options considered:** One hook for both consumers (the card and the block of the current result) with the result returned as a value; a hook that takes callbacks instead of `dispatch`; separate hooks that share one request function. Criteria asked: what the hook takes and returns when the block has no reducer.
- **Decision & justification (hook signature, student's words):** A fourth option: the same hook `useWeatherRequest(location, dispatch)` for both consumers; the block of the current result gets its own instance of the same reducer, created from the same place, so the hook needs neither callbacks nor a separate version.
- **Decision (`undefined` location, student's words):** The hook accepts `SavedLocation | undefined` because hooks cannot be called conditionally; before anything is chosen the current result has no place (`current[0]` is `undefined`), so `id`, coordinates and `isLoading` are `undefined` / `false`, the condition in the effect fails and no request is sent. For cards in the list the location always exists.
- **Decision (error text, student's words):** The text of the API `Error` goes through `fetchFailed` into the card and is shown unchanged, so the texts set in the API layer reach the user. For a thrown value that is not an `Error` the fallback `Unknown error` is shown; the student sees this as a weak spot (the phrase does not say what to do) and **Deferred** it: replace it with a human text later.
- **Decision (tests of the hook, student's words):** **Deferred by student** — priority is a working app with the main functions first; the hook tests (and the choice of how to keep requests off the network in them: mock the `api/weather` module or stub `fetch`) come after. Revisit before the coverage check.
- **Done (SavedLocations test):** Student fixed the test of `SavedLocations` for the new props (`dispatch` instead of two callbacks): it now checks the whole events `{ type: 'removed', id }` and `{ type: 'refetchStarted', id }`. She explained why it passes: cards are in `idle` / `success`, so the effect sends nothing; `toHaveBeenCalledWith` checks that a call exists, not the exact set (`toHaveBeenCalledTimes` would), and a card in `loading` would need a mock of the API module. 46 tests pass.
- **TODO:** Tests for the hook (success, error, no `dispatch` after unmount, abort when coordinates change); the fallback text for a non-`Error` value; how the block of the current result gets its reducer instance (where it lives, how Save moves the place to the main list).

## 2026-12-15 — SearchBar: the form

- **Did:** Student made the field and the units controlled; `onSubmit` calls `onSearch(query, units)`; props `onSearch`, `isSearching`, `error`; status and error paragraphs are shown conditionally; no `as` in the units handler. Checks: lint reports two `prefer-tag-over-role` errors (`role="search"`, `role="status"`), the format check fails on trailing spaces.
- **Options considered:** Where the typed text lives (in `SearchBar` or in `App`); what to build first (the controlled form, the search of cities, or the candidates on stubs); who handles an empty query (the form, the receiver, or the API layer). Criteria were asked as questions, one at a time.
- **Decision & justification (where the typed text lives, student's words):** In `SearchBar` itself. `App` needs only the result, the words and the units at the moment of submit; what the user types letter by letter is not its business, and it should not re-render on every letter.
- **Decision & justification (order of work, student's words):** The form first (variant A: controlled fields, the form hands up the words and the units on submit). It is the smallest and most visible piece, needs no network, and both the search hook (it needs the words and the units) and the form tests depend on it; starting from stubs of the candidates would have to be rewritten later with real data. Student wrote the first sketch of the markup in `SearchBar.tsx` (labelled field via `useId`, `role="search"`, units select, `role="status"` and `role="alert"` paragraphs).
- **Decision & justification (empty query, student's words):** The form checks it: on an empty field the user needs a hint, not silence, so the `required` attribute stops the submit; the API layer still returns an empty list for a blank query as a safety net.
- **Decision & justification (empty query hint, student's words):** The native "Please fill out this field" bubble is turned off with `noValidate` so it does not stand out from the styles, and the form shows its own hint. This revises the earlier `required`-only decision. Result in code: the query is trimmed, an empty or spaces-only query sets the hint `Enter a city name to search.` and is not sent up, the hint disappears when the user types; the hint has priority over the error from outside. `required` stays on the field.
- **Done (styles):** Student wrote `SearchBar.css` (grid, tokens, brackets around the button text via CSS, one column on a narrow screen). Lint now shows only a `max-lines-per-function` warning (55 lines of 50); format is clean. `App` has a temporary `console.info` in `onSearch` to see the component while styling.
- **Done (refactor):** `SearchBar` was split into `UnitsSelect`, `SearchFeedback` and the form; the `max-lines-per-function` warning is gone. Lint, format, type check and 46 tests pass.
- **Decision & justification (units control, student's words):** Switching the units from a `select` to radio buttons: both options are visible at once, so it is clear there are only two, and radio buttons can be styled, unlike the browser's dropdown list. Hint given: a group of radios needs a labelled container (`fieldset` + `legend`) and a shared `name`.
- **Decision & justification (focus on the text field):** The field keeps the global focus ring together with its own border (visible as a double line). Options shown: keep the ring and drop the field's own border in focus; keep the border and make it the focus indicator; another way. Declined by student — chose to leave it as it is but gave no reason. Justification still owed.
- **Done (units radio buttons):** Student rebuilt the units control as radio buttons: `fieldset` with a hidden `legend`, a shared `name` from `useId`, options from a `UNIT_OPTIONS` list, the checked option inverted, a visible focus ring on the label for the keyboard; autofill colours were overridden. Lint and type check pass; format still to run.
- **TODO:** Justification for leaving the focus border as it is; tests of the form; `pnpm format:fix`.

## 2026-12-15 — The hook `useLocationSearch`

- **Did:** Student wrote `src/hooks/useLocationSearch.ts`: `SearchRequest` `{ query, units }`, a `search(query, units)` function, an effect on `[request]` with an `AbortController` and a `signal.aborted` check before every state update. First draft used four separate `useState`; in the `catch` it set `status` and `error` but not `locations`, so old candidates stayed next to the error. The student saw the risk only after the implementation, after the question.
- **Options considered (search state):** Four separate `useState`; one `useState` with an object `{ status, locations, error }`; `useReducer`. Criterion given: which option makes a desync impossible and not only unlikely, and what it costs in code.
- **Decision & justification (where the search state lives, student's words):** In a separate hook `useLocationSearch`, not in `App`: everything about the search is in one place, `App` does not grow, and the hook is easy to test on its own.
- **Decision & justification (the submitted request as one object, student's words):** The request is kept as one object `{ query, units }`: the pair is always consistent, and every submit gives a new object, so a repeated search of the same city also runs the effect again (effect dependencies are compared by reference).
- **Decision & justification (search state shape, student's words):** One `useState` with an object `{ status, locations, error }`: every transition sets all the fields at once, so forgetting to clear the candidates is impossible. `useReducer` is too much here: there are only three transitions and all are in one file. Example of the bug she named: «Berlin» is found, the next search fails, and the old Berlin candidates stay under the error and look like the result of the new search.
- **Decision & justification (nothing found, student's words):** No new status `empty`: `status === 'success'` with an empty list of candidates means "found no places", and a non-empty list means "found several".
- **Done (search state rewritten):** Student rewrote `useLocationSearch` with one `SearchState` object (`status`, `searchedLocations`, `error?`) and an `IDLE_STATE`; all three transitions set every field. Lint, format and type check pass. Old commented-out code was left in the file (to remove).
- **Done (search connected):** Student connected `useLocationSearch` in `App` (`onSearch={search}`, `isSearching` from the status, `error` passed through) with a temporary line "Found: N". Checked by hand in the browser: a search, an empty field and an offline search work. Lint, type check and 46 tests pass; format to run.
- **TODO:** Remove the commented-out code and the temporary line "Found: N"; tests of the hook; how a repeated submit of the same words behaves while a request is running.

## 2026-12-15 — Choosing a place from the candidates

- **Did:** No code. Student chose where the chosen place lives before writing the list of candidates.
- **Decision & justification (the chosen place, student's words):** The chosen place lives in `App`, through a hook `useCurrentResult`: both the list of candidates and the block of the result need to know about it. On a new search the choice is reset, so an old result does not hang under a new list. Options shown: in `App`; inside the result block; in `useLocationSearch`. Criteria: who else must know about the choice, and what happens to it on a new search.
- **TODO:** The list of candidates (what to show for an empty list and for a search with no results); `useCurrentResult`; the block of the current result with Save; reset of the choice on a new search.

## 2026-12-15 — Candidate list: decisions before the code

- **Did:** No code yet. Student decided how the list of candidates works, before writing it.
- **Options considered:** Not listed by the coach: the student answered open questions and named the criteria herself.
- **Decision & justification (empty state, student's words):** An empty list renders nothing, and `App` shows the "not found" message: it depends on the status and the query text, and the list does not know about them.
- **Decision & justification (props, student's words):** The list receives the candidates and `onSelect`. On a choice it passes the place up, and `App` decides what happens next. Units and status are not passed: the list does not need them.
- **Decision & justification (content of a row, student's words):** The row shows the name, region and country, like the cards. Coordinates are not shown: matches on all three fields are rare, and extra text makes the list harder to read.
- **Decision & justification (element for the click, student's words):** A row is `<button type="button">` inside `<li>`: focus, Enter and Space work without extra code, and a choice is an action, not a navigation to a link.
- **Concepts explained:** None.
- **TODO:** How a missing region is shown; tests of the list (click calls `onSelect` with the place; keyboard).

## 2026-12-15 — `SearchedLocationsList` component

- **Did:** Student wrote `SearchedLocationsList` (`src/components/SearchedLocationsList/SearchedLocationsList.tsx`): returns `null` for an empty list, otherwise `<ul aria-label="Found places">` with `<li><button type="button">` per place; the row text comes from `formatLocationHeader` (it already handles a missing region). Matches the decisions logged above.
- **Concepts explained (student explained back, coach confirmed):** `key` lets React tell rows apart when the list changes; with an index as the key, row 2 stays "row 2" even if it is another city now. `aria-label` on the list gives a screen-reader user the same orientation a heading gives a sighted one. The row is tied to its place in one spot: `onClick={() => onSelect(place)}` inside `map`, where the arrow function closes over the `place` of that step.
- **TODO:** Tests of the list (decision about what to test is still to be made); connect the list in `App`; `useCurrentResult`.

## 2026-12-15 — Tests of `SearchedLocationsList`

- **Did:** No code. The options (render, click, keyboard, empty list) were shown with criteria and reading.
- **Decision & justification:** Deferred by student — first bring the search to a working state; revisit tests of the list after that.
- **TODO:** Revisit: what to test in the list, and tests of `useLocationSearch`.

## 2026-12-15 — Planning: where the selected place is stored

- **Did:** No code. Student described the plan for `useCurrentResult`, the result block and the connection in `App`. Student's plan for `select`: dispatch `removed` (drops the previous selected place, if any), then `added` (puts the new place with `status: 'loading'`); the block then requests the weather for it.
- **Options considered:** (A) the selected place inside the saved-locations reducer state; (B) a separate small state inside `useCurrentResult`; (C) another way. Criteria: how "selected" differs from "saved" and what Save does with each; what the saved list shows while the user is only choosing; who requests the weather and when; testing it on its own. Reading: `docs/hooks.md` → Basic Hooks (`useState`), Advanced Hooks (`useReducer`).
- **Decision & justification (student's words):** B. The selected place is stored apart from the saved list, in a second `useReducer` with the same reducer function inside `useCurrentResult`. Only Save changes the main list: it adds the place once the weather has arrived. So a choice does not create extra cards, and it can be tested separately.
- **Concepts explained:** None.
- **TODO:** `useCurrentResult` (`select`, `clear`); the result block with Save; `App`: list, block, `handleSearch` with reset, "No places found" message. Open: what Save does if the weather request is still loading or failed; who fires the weather request (the block, as the student said, via `useWeatherRequest`?).

## 2026-12-16 — Hook `useCurrentResult`

- **Did:** Student wrote `useCurrentResult` (`src/hooks/useCurrentResult.ts`): a second `useReducer(savedLocationsReducer, [])`; `selected` is the first item; `select(place, units)` dispatches `removed` for the previous place, then `added` with `status: 'loading'`; `clear` removes the selected place; the weather is requested by `useWeatherRequest`. Format and lint run by the student. Matches the decision logged above.
- **Concepts explained (student explained back, coach confirmed against the code):** A request for the first place is cancelled when the user picks another one: the effect dependencies change, React runs the cleanup of the old effect (`controller.abort()`), and `loadWeather` also checks `signal.aborted` before dispatching, so a late answer is ignored. The order `clear()` then `added` matters: with the opposite order, choosing the same place twice gives `added` ignored (the id exists), then `removed` — the result disappears although the user clicked it.
- **TODO:** The result block with Save (what Save does while the weather is loading or failed — still open); `App`: list, block, `handleSearch` with reset, "No places found" message.

## 2026-12-16 — Planning: Save and Retry in the result block

- **Did:** No code. Student decided how Save behaves while the weather is not ready.
- **Options considered:** (A) Save hidden until the weather arrives; (B) shown but disabled; (C) active, saving the place as it is; (D) another way. Criteria: the earlier decision "Save adds the place once the weather has arrived"; whether the user can see why Save is unavailable; what the user can do after an error. Reading: `docs/TASK.md`, `docs/hooks.md` → `useEffect`.
- **Decision & justification (student's words):** Save is always shown but disabled until the weather is there; the reason is visible next to it (loading or error). On an error the block has Retry. A place without weather cannot be saved.
- **Concepts explained:** None.
- **TODO:** The result block (weather of the selected place, Save, Retry); how Retry restarts the request (the reducer already has `refetchStarted`); `App`: list, block, `handleSearch` with reset, "No places found" message.

## 2026-12-16 — `CurrentResult`, connection in `App`, `SearchBar` tests

- **Did:** Recorded after the fact from the commits. Student wrote `CurrentResult` (reuses `SavedLocationItem`; Save with `aria-disabled` until the status is `success`), added `retry` to `useCurrentResult`, connected the candidate list and the result block in `App` (`handleSearch` clears the choice, "No places found" message, `handleSave`), and added two `SearchBar` tests. Checked by the coach: type check and lint pass, 48 tests pass, coverage lines 82.72%; `CurrentResult` has no tests. Uncommitted: coverage `include` / `exclude` in `vite.config.ts`.
- **Decision & justification (`SearchBar` tests):** Unresolved (not student's call) — the coach had not asked about them.
- **Concepts explained:** None.
- **TODO:** Why `aria-disabled` and not `disabled`; what Save does for an already saved place; tests of `CurrentResult`, the list and the hooks; `App` still starts from `MOCK_SAVED_LOCATIONS`.

## 2026-12-16 — `aria-disabled` on Save and Refetch

- **Did:** No code. Student explained the choice already made in the code.
- **Options considered:** Not listed by the coach: the student was asked why `aria-disabled` and not `disabled`, and what it changes for keyboard users.
- **Decision & justification (student's words):** Save and Refetch use `aria-disabled`, not `disabled`: the button stays in the Tab order and does not lose focus, the reason is visible next to it, and the guard against a click is in the handler.
- **Concepts explained:** None.
- **TODO:** What Save does for an already saved place; tests of `CurrentResult`.

## 2026-12-16 — Planning: Save for an already saved place

- **Did:** No code. Student found the problem: `added` is ignored for an existing `id`, then `clear()` closes the block, so Save looks as if it worked although nothing appeared. Student named it her own oversight in `handleSave`.
- **Options considered:** (A) say "already saved" after the click; (B) show it in the result block in advance and disable Save; (C) refresh the weather of the saved card; (D) own option. Criteria: when the user learns about the duplicate; what happens to the result block; other units of the saved card; new events or state and where the check lives. Reading: `docs/TASK.md`, `docs/hooks.md` → `useState`.
- **Decision & justification (student's words):** B. The duplicate is blocked in advance: the user learns about it before the click, not after. The `isSaved` check is computed from the list and not stored separately, so it cannot get out of step with it. Units are not replaced: a place is identified by `id`.
- **Concepts explained:** None.
- **TODO:** Implement `isSaved` and the reason text next to Save; tests of `CurrentResult` (loading, error, already saved).

## 2026-12-16 — Block Save for an already saved place

- **Did:** Student computed `isSaved` in `App` from the saved list by `id`, passed it to `CurrentResult` (Save is `aria-disabled`, "Already in saved locations." is shown), added `CurrentResult.css` and a two-column layout on wide screens. Checked by the coach: type check, lint and 48 tests pass; format check fails on `App.tsx`, `CurrentResult.tsx`, `CurrentResult.css`. Matches the decision logged above.
- **Concepts explained:** None.
- **TODO:** Run `pnpm format`; remove commented-out CSS; tests of `CurrentResult`.

## 2026-12-16 — Why `isSaved` is derived

- **Did:** No code. Student explained the concept back.
- **Concepts explained (student's words, coach confirmed):** `isSaved` is computed from the list, not stored: a second source of truth would have to be updated on Save, Remove and load, and after a forgotten update Save would stay blocked for a place that is no longer in the list.
- **TODO:** Format; manual check of the duplicate block; tests of `CurrentResult`.

## 2026-12-16 — Planning: units switch and the current result

- **Did:** No code. Student found the problem herself: after switching metric/imperial the block of the current result keeps the old units until she searches and picks the place again.
- **Options considered:** Not listed by the coach: the student brought the problem together with her decision.
- **Decision & justification (student's words):** Units are lifted into `App`, and the switch controls the result block at once. Saved cards still keep the units they were saved with.
- **Concepts explained:** None.
- **TODO:** Implement; decide which units Save stores; how `SearchBar` receives the units and reports the change.

## 2026-12-16 — Units lifted into `App`

- **Did:** Student moved `units` into `App` (`SearchBar` receives `units` and `onUnitsChange`), showed the current result as `{ ...selected, units }`, and updated the `SearchBar` tests (one new). She also made Save replace a card saved with other units (`removed`, then `added`), with a hint in the block. Checked by the coach: type check and format pass, 49 tests pass, lint warns that `App` is over 50 lines.
- **Decision & justification (replace on other units):** Not stated yet. It changes the earlier decision "units are not replaced: a place is identified by `id`"; the reason was asked.
- **Concepts explained:** None.
- **TODO:** Reason for replacing; remove the commented-out line in `SearchBar`; the lint warning on `App`; whether `useLocationSearch` still needs to return `units`.

## 2026-12-16 — Reason for replacing a card saved with other units

- **Did:** No code. Student gave the reason for the change logged above.
- **Decision & justification (student's words):** "I replace it because the user wants the same place in the new units." This replaces the earlier "units are not replaced"; a place is still identified by `id`, and Save stays blocked when the units are the same.
- **Concepts explained:** None.
- **TODO:** Check where the replaced card lands in the list; remove the commented-out line in `SearchBar`; the lint warning on `App`.

## 2026-12-16 — Planning: a hook for the saved locations

- **Did:** No code. Student chose what to move out of `App` to shorten it.
- **Options considered:** Not listed by the coach: the student was asked which part of `App` can be moved out and what its parts have in common.
- **Decision & justification (student's words):** Move everything about the saved locations list into a hook. It will soon be needed for `useLocalStorage` anyway, so the work is not wasted.
- **Concepts explained:** None.
- **TODO:** Write the hook (what it returns, where `isSaved` / `willReplace` and `handleSave` live); persistence with `useLocalStorage` is a separate step.

## 2026-12-16 — Hook `useSavedLocations`

- **Did:** Student moved the saved list into `useSavedLocations(current, onSaved)`; it returns `locations`, `dispatch`, `isSaved`, `willReplace`, `save`. Checked by the coach: type check, lint (the `App` length warning is gone) and format pass, 49 tests pass, coverage lines 83.41%. The new hook and `CurrentResult` have little test coverage.
- **Concepts explained:** None.
- **TODO:** Commit (`vite.config.ts` separately); persistence with `useLocalStorage`; tests of the hooks and `CurrentResult`.

## 2026-12-16 — Planning: what survives a reload

- **Did:** No code. Student decided what goes into `localStorage`.
- **Options considered:** Not listed by the coach: the student was asked what of `status`, `weather`, `error` to keep, and what happens to a card that was `loading` at reload time.
- **Decision & justification (student's words):** `localStorage` holds the places and the last weather snapshot. `status` and `error` are reset on load: all cards start as `loading` and refresh themselves, because the previous request is no longer running after a reload.
- **Concepts explained:** None.
- **TODO:** The `useLocalStorage` hook boundary; what happens with broken or missing stored data; tests.

## 2026-12-16 — Hook `useLocalStorage`

- **Did:** Student wrote a generic `useLocalStorage(key, initialValue)` (lazy read with `try/catch`, write in an effect) and used it in `useSavedLocations`; the mock list is no longer the starting value; `status` and `error` are reset in a mount effect. Checked by the coach: 49 tests pass; type check and lint fail on the unused `useReducer` import; format check fails on both hook files.
- **Decision & justification (generic hook):** Choice visible in the code (option A). Justification not stated yet; asked.
- **Concepts explained:** None.
- **TODO:** Justification; fix lint and format; valid JSON of the wrong shape; tests of the hooks.

## 2026-12-16 — Reason for a generic `useLocalStorage`

- **Did:** No code. Student gave the reason for the choice logged above.
- **Decision & justification (student's words):** The hook can only read JSON by a key and write it on change; this does not depend on weather, and everything that knows about places (the key, resetting statuses) stays in `useSavedLocations`, so the hook can be tested separately on any simple value.
- **Concepts explained:** None.
- **TODO:** Fix lint and format; valid JSON of the wrong shape; tests of the hooks.
