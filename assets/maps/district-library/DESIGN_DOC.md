# U.S. Congressional District Map Library — Design Document

## 1. Purpose & Deliverable Scope

* **Goal**: Generate a standalone, realistic, population-weighted congressional district map library for all **50 U.S. states** covering every Electoral Vote count from **EV 3 to EV 100** (`N = 1..98` House districts per state), with **3 distinct variants** per multi-district EV count (`292` maps per state, `14,600` maps total).

* **Storage & Delivery**: Every approved state's full library is written to `assets/maps/district-library/<STATE>.json.gz` alongside `manifest.json` and this `DESIGN_DOC.md`. No game files (`engine.js`, `app.js`, `index.html`, `maps-0.3.js`, `build.ps1`) are modified until all 50 states pass review. Once all 50 states are finalized through Wyoming, the entire `district-library` folder will be packaged and delivered.

* **Review Standard**: States are reviewed alphabetically, one at a time, using a **36-panel (`6×6`) sanity-check sheet** containing:

  1. The **Real 2026 Congressional Map** (from `maps-0.3.js`),

  2. The **2020 U.S. Census Tract Population Reference**, and

  3. **34 generated examples** spanning `EV 4..100` (including multiple variants at key counts).

## 2. Core Cartographic & Population Rules (Synthesized from Nevada, Alabama & Alaska Reviews)

### Rule 1 — Strict Land-Border Contiguity (Zero Exclaves, Zero Water Jumps)

* Every district on a state's mainland must be **one single contiguous land polygon** clipped strictly inside the exact state border (`assets/maps/us-geo.json`), with zero overhangs and zero gaps.

* **Water borders do not count** as contiguity (from Alaska review). Districts must never jump across bays, inlets, sounds, or rivers to connect separated mainland pieces.

* True offshore islands (e.g., Kodiak, Hawaii archipelago, Michigan's Upper Peninsula, Long Island) attach only to their single nearest land-contiguous neighbor.

### Rule 2 — Equal Population Grounded in Real 2020 Census / State Legislative Data

* Districts must reflect **real population distribution** using 2020 U.S. Census Tract Centers of Population (`CenPop2020_Mean_TR.txt`) and, where helpful (e.g., Alaska's 40 State House districts), official 2024 Census State Legislative District (`SLDL`) geometry.

* **No extreme population disparities**: Every district at a given seat count `N` must stay close to `state_pop / N` (never `2×–5×` imbalances or zero-population rural cells).

* **Metro / Suburb / Rural Benchmark** (from Nevada 8-seat benchmark):

  * Major metros must split realistically into **distinct urban core seats + visible suburban ring seats**, while secondary cities and rural regions receive their real population-proportional share.

  * *Nevada @ 8 example*: 1–2 Las Vegas city-core districts, 3–4 Las Vegas suburban districts, 1 Reno district, and 1 Northern/Northwestern desert district.

  * *Arizona @ 9 example*: \~5–6 Phoenix Valley districts (1–2 visible Phoenix urban core + 3–4 distinct North/East/West Valley suburban seats), \~1–2 Tucson / Southern AZ districts, and \~2 Northern/Western rural districts.

### Rule 3 — No Extreme Visual Size Disparities & No Oversized Rural Blobs

* **Low Seat Counts (`N = 2..10`)** (from Alaska review): Avoid trapping an entire metro into a microscopic speck while one rural district covers 95%+ of the state. Pair urban cores with adjacent regional corridors where needed so every district has both equal population and readable visual presence.

* **High Seat Counts (`N = 15+`)** (from Alabama review): Rural districts must subdivide cleanly at extreme seat counts (`15..98`) rather than remaining oversized rural caps while metros splinter into unreadable slivers.

### Rule 4 — Straighter, Cleaner Political Boundary Style

* **Straighter overall, especially on long rural borders** (from Wyoming/Nevada & Arkansas reviews): Politicians avoid unnecessary squiggles where population is sparse; long rural borders must read like clean, straight county/survey-line boundaries (tight `±8%` rural grid jitter, reduced `0.04–0.10` terrain wave scaled to `12%` in rural areas, plus 3-pass contiguity-preserving stair-step straightening).

* **Clean, mildly organic inside metros & suburbs**: Inside populated cities and suburbs, keep borders clean with restrained political bends — never jagged, stair-stepped, or jigsaw-puzzley.

### Rule 5 — Respect Natural State Geography & Regional Orientation

* Primary splits should follow each state's natural political and geographic axes rather than arbitrary diagonal or counter-intuitive cuts:

  * **Alaska**: Built from the 40 real 2024 State House districts with strict land-only contiguity, exact matching House-seat counts for `N <= 10` (`20/20`, `13/13/14`, `10×4`, `8×5`, `6/6/7/7/7/7`, ..., `4×10`), North–South orientation, and area-balanced regional pairings.

  * **Arizona**: Clear Phoenix urban/suburban structure (Maricopa Valley), distinct Tucson / Pima Southern anchor, and clean straighter-bordered Northern (Flagstaff / Navajo / Mogollon) and Western (Yuma / Mohave / Colorado River) rural districts.

  * **Colorado**: Clear Front Range spine (Fort Collins, Boulder, Denver, Colorado Springs, Pueblo) with boosted Colorado Springs metro weight (`2.35×`) on `12+` district maps so El Paso County forms a prominent multi-district cluster alongside Denver.

### Rule 6 — Avoid Parallel Strip ("Barcode") Districts

* **No parallel stripes** (from Arizona review): Real-world congressional maps rarely stack 3+ tall or wide districts running in parallel side-by-side from one end of a state to the other.

* Alternate split orientations across recursive regional cuts (producing compact, block/quadrant-style regions rather than parallel vertical or horizontal bars).

### Rule 7 — Less Symmetry (Avoid Mirrored / Windowpane Grids)

* **Asymmetric, organic regional layouts** (from Iowa review): Real congressional maps rarely divide a state into mirrored `2×2` windowpanes or symmetric checkerboard grids.

* Mix asymmetric recursive splits (such as `1 + (k-1)` or `1/3 + 2/3` alongside `1/2 + 1/2`), vary child split angles independently across branches (`45°–130°` rather than rigid `90°` crosshairs, while still preventing parallel barcode stripes), and allow mild per-district aspect variation (`1.0–1.45×`) so regions wrap naturally around cities and borders.

### Rule 8 — Metro-Anchored Regional Corridors (Kansas `4 Dist` Benchmark)

* **Anchor districts on real metro & regional corridors** (from Kansas `4 Dist v0/v1` approval): Let each major city cluster (e.g., Kansas City/Lawrence/Topeka, Wichita; Louisville, Lexington, Northern Kentucky) anchor its own compact, organic district while surrounding rural expanses form clean, sweeping, straighter-bordered regional seats—asymmetric, non-grid, and closely population-balanced.

## 3. Technical Implementation Standard

1. **Land Mosaic**: Combine urban Census-tract Voronoi cells (\~280–340 cells in dense metros) with lightly jittered survey-grid rural cells (\~140–180 cells in sparse regions so rural edges stay straighter), strictly clipped to `us-geo.json` and exploded to single land polygons with true shared-land-edge adjacency (`inter.length > 0.02`).

2. **Population-Balanced Contiguous Growth**: Grow `N` contiguous districts via population-throttled multi-source Dijkstra (progressively penalizing expansion once a district exceeds `75%` of `target_pop = total_pop / N`) with density-modulated terrain cost (`22%` wave amplitude in sparse rural cells -> straighter borders; `100%` in metros -> organic urban curves).

3. **Contiguity-Preserving Population Refinement**: Run local boundary-cell swaps from over-populated to adjacent under-populated districts, accepting each swap only if the donor district remains 100% single-component contiguous, followed by 2 passes of contiguity-preserving spike smoothing.

4. **Verification Gate (Per State)**: Before presenting any state's 36-panel sheet, audit:

   * Exact district count for all `EV 3..100` (`0` mismatches),

   * `0` non-contiguous mainland districts (`0` water jumps),

   * Tight population balance (no `>2×` disparities at low `N`, no `0`-pop districts),

   * Visual inspection of all 36 panels against the Real 2026 Map and Census population reference.

## 4. Expanded Union Docket (States #51–59)

Following Wisconsin (#49) and Wyoming (#50), the library expands with 9 additional jurisdictions:

* **#51 Puerto Rico (`PR`)**

* **#52 District of Columbia (`DC`)**

* **#53 Western Canada (`WC`)** — Alberta, Manitoba, Saskatchewan

* **#54 Greater Alaska (`GAK`)** — Alaska, Yukon, Northwest Territories, Nunavut

* **#55 British Columbia (`BC`)**

* **#56 Ontario (`ON`)**

* **#57 Quebec (`QC`)**

* **#58 Newfoundland (`NL`)**

* **#59 The Maritimes (`MR`)** — Nova Scotia, New Brunswick, Prince Edward Island