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
