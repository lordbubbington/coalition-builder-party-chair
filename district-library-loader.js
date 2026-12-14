// ============================================================================
// Coalition Builder: Party Chair — 59-State District Map Library Loader (v1.1.0)
// ============================================================================
// Loads per-state gzipped congressional district maps from:
//   assets/maps/district-library/<STATE>.json.gz
// Supports:
//   - All 50 U.S. states (AL–WY): EV 3..100 (N=1..98), Big 4 (CA, FL, NY, TX): EV 3..202 (N=1..200)
//   - Conditional main-map insets for DC & Puerto Rico (PR) gated by boolean flags
//     (game.dcStatehood / game.prStatehood) — hidden by default until triggered
//   - Stored Expanded Union library states (#53–#59: WC, TER, BC, ON, QC, NL, MR)
//     available on demand for future statehood/expansion patches
// ============================================================================

(function DistrictMapLibraryModule(root) {
  'use strict';

  const LIBRARY_BASE_PATH = 'assets/maps/district-library';
  const BIG4_STATES = new Set(['CA', 'FL', 'NY', 'TX']);
  const STORED_EXPANDED_STATES = ['WC', 'TER', 'BC', 'ON', 'QC', 'NL', 'MR'];
  const CONDITIONAL_INSET_STATES = ['DC', 'PR'];

  // Affine transforms projecting local DC.json.gz / PR.json.gz coordinates into
  // the 960x620 national map bottom row (to the right of Hawaii, clear of TX/FL).
  const INSET_TRANSFORMS = {
    DC: {
      scale: 0.327273,
      tx: 312.455,
      ty: 507.455,
      frame: { x: 318, y: 506, width: 74, height: 88, rx: 6 },
      label: 'DC',
      name: 'District of Columbia',
      defaultEv: 3,
      defaultSeats: 1,
      census2020Population: 689545,
    },
    PR: {
      scale: 0.635863,
      tx: 401.219,
      ty: 494.044,
      frame: { x: 406, y: 506, width: 166, height: 88, rx: 6 },
      label: 'PR',
      name: 'Puerto Rico',
      defaultEv: 6,
      defaultSeats: 4,
      census2020Population: 3285874,
    },
  };

  // Pre-baked EV=3 outlines in 960x620 national inset space so DC and PR render
  // synchronously on the very first frame whenever their boolean flags are true.
  const PREBAKED_INSET_STATES = {
    DC: {
      id: 'DC',
      name: 'District of Columbia',
      ev: 3,
      cx: 362.4,
      cy: 550.0,
      q: "wjEumIsAtAUPq@t@uGnGkCgCgAiAsJoJmCqC|E}ETSlCsChAcAf@k@FAlEsE?~@G~ABHDf@Er@DXHHF?DCFJ?XCJM?QEUFOdALn@Zp@AH@PFRLTJFDAEMBKNCJP?LNZDDN?\\z@RjADBHD`AFj@NRLh@b@JJNj@d@j@PXDV",
      isStatehoodInset: true,
    },
    PR: {
      id: 'PR',
      name: 'Puerto Rico',
      ev: 6,
      cx: 500.4,
      cy: 550.0,
      q: "kyGoqIKFc@He@PEFc@R?XJZAXMFQPk@Ha@CQBa@GA@q@WUAO@k@Gg@Fk@EADe@@y@US@KCKD?DOAMH]?EBS?q@IM@CB]IKBMI_AGKHEHi@BCBQKA@?BYAMEIBOIW@IEWH]MWC]?EBCF?QMKUBKJEQGGS@?Q_@J?DDDDANJGBJBFCDL[GKBEGYIW?ACOEWBILiAQSBADGAWOk@EY[MBMHHMACYHC?BMKCUSG?MHCIMIGES?GEWBKLC??IG?ITE?CGDQB??GLK?CECBCGG@WCGJQCIG?DMGMGCKHBMGOMIDCFDDECGFEBNLJLI?IGC@KG@DGDDFGNHDAFEREDICIFDHAHFPIHSZQ?ELUAKJOAKLMCEDQFAHDLKBBBAEG@ICIDSH@NKJ@NUDBD?VQN?FEPAPBFED?JJX@b@_@XNH?b@SPC\\SBBCBB@BE`@DFIFBFJK@UGCFC?ABb@Nj@[JAFHN@JE@TB@@CPJHJRAPMH@AI@ADD?MFD@KFGDFLH^HHNZPLEFDTCrA]PHLADGFFE@BFHDVCNKJADFP@PHDFH@VAHQFFE?ADBFEB@BD?FDVOF@@MFB?KM@IH@OVGJIRGTFFE@GDHHG@D@@TCBD?JN@DFDMMAIGDGPA@EMGBGZHHCAHNJJ@DTT?AIJFCDB?DEHDJ?DEBDPBLC?QFBAFFC@OLEz@JJHL?JKAOEC?E@?@BFCBDCD?FDBN?@b@AHIHa@LCHBFD??B@C^HMLBHEJEAGDFFBCBHCFBBOLAFB\\GHAF?HHD_@^EPDD?DPJ?TLVBRDFl@LRj@!utIkzIc@?o@PO@m@HAHIBg@De@ECCE@[IGBWIQFMOE@ACDCHBLEDHHA@ECAHCBBHGFB@KHCF@MFVJ@EJCCCDA?IDBVCDD?EJA?EDLB?HGQG@CNEBNF?@EIADMBD@ED@CDBBLCJBXC^O\\FJD@FDB!waGs{IGFCX[FWIMBOFKMGOBOFCRWJCPAFDPDNPF@",
      isStatehoodInset: true,
    },
  };

  // Internal caches
  const stateCache = new Map();       // stateId -> transformed parsed JSON
  const inFlightLoads = new Map();    // stateId -> Promise<object|null>
  const failedStates = new Set();     // stateId -> avoid tight retry loops
  let manifestCache = null;
  let manifestPromise = null;

  // --------------------------------------------------------------------------
  // Polyline (q) decode / affine transform / encode helpers (0.1 px precision)
  // --------------------------------------------------------------------------

  function decodePolylineRing(encoded) {
    const pts = [];
    let idx = 0;
    let x = 0;
    let y = 0;
    const len = encoded.length;
    while (idx < len) {
      let shift = 0;
      let res = 0;
      let b;
      do {
        b = encoded.charCodeAt(idx++) - 63;
        res |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20 && idx < len);
      x += (res & 1) ? ~(res >> 1) : (res >> 1);

      shift = 0;
      res = 0;
      do {
        b = encoded.charCodeAt(idx++) - 63;
        res |= (b & 0x1f) << shift;
        shift += 5;
      } while (b >= 0x20 && idx < len);
      y += (res & 1) ? ~(res >> 1) : (res >> 1);

      pts.push([x / 10, y / 10]);
    }
    return pts;
  }

  function encodeSigned(val) {
    let v = val < 0 ? ~(val << 1) : (val << 1);
    let out = '';
    while (v >= 0x20) {
      out += String.fromCharCode((0x20 | (v & 0x1f)) + 63);
      v >>= 5;
    }
    out += String.fromCharCode(v + 63);
    return out;
  }

  function encodePolylineRing(pts) {
    let out = '';
    let px = 0;
    let py = 0;
    for (let i = 0; i < pts.length; i++) {
      const ix = Math.round(pts[i][0] * 10);
      const iy = Math.round(pts[i][1] * 10);
      out += encodeSigned(ix - px);
      out += encodeSigned(iy - py);
      px = ix;
      py = iy;
    }
    return out;
  }

  function transformQ(qStr, tf) {
    if (!qStr || !tf) return qStr;
    return qStr.split('!').map((ring) => {
      if (!ring) return '';
      const pts = decodePolylineRing(ring);
      const tpts = new Array(pts.length);
      for (let i = 0; i < pts.length; i++) {
        tpts[i] = [pts[i][0] * tf.scale + tf.tx, pts[i][1] * tf.scale + tf.ty];
      }
      return encodePolylineRing(tpts);
    }).join('!');
  }

  function transformStatePayloadIfNeeded(stateId, payload) {
    const tf = INSET_TRANSFORMS[stateId];
    if (!tf || !payload || !payload.byEv) return payload;
    const transformedByEv = {};
    Object.keys(payload.byEv).forEach((evKey) => {
      const variants = payload.byEv[evKey];
      if (!Array.isArray(variants)) return;
      transformedByEv[evKey] = variants.map((variant) => (
        Array.isArray(variant)
          ? variant.map((d) => ({
              ...d,
              q: transformQ(d.q, tf),
              cx: Math.round((Number(d.cx || 0) * tf.scale + tf.tx) * 10) / 10,
              cy: Math.round((Number(d.cy || 0) * tf.scale + tf.ty) * 10) / 10,
            }))
          : variant
      ));
    });
    return {
      ...payload,
      viewBox: '0 0 960 620',
      insetTransformApplied: true,
      byEv: transformedByEv,
    };
  }

  // --------------------------------------------------------------------------
  // Statehood Boolean Flag Helpers (no triggers yet — flags set externally)
  // --------------------------------------------------------------------------

  function isDcStatehoodActive(game) {
    return Boolean(game && (game.dcStatehood === true || game.statehood?.dc === true || game.federalReforms?.dcStatehood === true));
  }

  function isPrStatehoodActive(game) {
    return Boolean(game && (game.prStatehood === true || game.statehood?.pr === true || game.federalReforms?.prStatehood === true));
  }

  /**
   * Returns the array of state map geometry objects to render on the national SVG map.
   * - When dcStatehood is false: preserves exact baseline behavior (DC included only when isPres=true).
   * - When dcStatehood is true: replaces DC's tiny dot with its bottom-row inset and shows it on ALL map modes.
   * - When prStatehood is false: Puerto Rico is omitted.
   * - When prStatehood is true: appends Puerto Rico's bottom-row inset on ALL map modes.
   */
  function getMapStates(baseStates, game, options = {}) {
    const list = Array.isArray(baseStates) ? baseStates : [];
    const isPres = Boolean(options.isPres);
    const dcActive = isDcStatehoodActive(game);
    const prActive = isPrStatehoodActive(game);

    const out = [];
    let hasDc = false;
    let hasPr = false;

    for (let i = 0; i < list.length; i++) {
      const st = list[i];
      if (!st) continue;
      if (st.id === 'DC') {
        if (dcActive) {
          const ev = game?.electoralVotesByState?.DC ?? game?.federalReforms?.electoralVotesByState?.DC ?? st.ev ?? 3;
          out.push({ ...st, ...PREBAKED_INSET_STATES.DC, ev });
          hasDc = true;
        } else if (isPres) {
          out.push(st);
          hasDc = true;
        }
        continue;
      }
      if (st.id === 'PR') {
        const ev = prActive ? (game?.electoralVotesByState?.PR ?? game?.federalReforms?.electoralVotesByState?.PR ?? st.ev ?? 6) : 0;
        out.push({ ...st, ...PREBAKED_INSET_STATES.PR, ev, isTerritory: !prActive });
        hasPr = true;
        continue;
      }
      out.push(st);
    }

    if (dcActive && !hasDc) {
      const ev = game?.electoralVotesByState?.DC ?? game?.federalReforms?.electoralVotesByState?.DC ?? 3;
      out.push({ ...PREBAKED_INSET_STATES.DC, ev });
    }
    if (!hasPr) {
      const ev = prActive ? (game?.electoralVotesByState?.PR ?? game?.federalReforms?.electoralVotesByState?.PR ?? 6) : 0;
      out.push({ ...PREBAKED_INSET_STATES.PR, ev, isTerritory: !prActive });
    }

    return out;
  }

  /**
   * Renders subtle inset frames behind active DC / PR statehood insets.
   * Returns empty string when neither flag is active.
   */
  function renderStatehoodInsetFrames(game) {
    const parts = [];
    if (isDcStatehoodActive(game)) {
      const f = INSET_TRANSFORMS.DC.frame;
      parts.push(
        `<rect x="${f.x}" y="${f.y}" width="${f.width}" height="${f.height}" rx="${f.rx}" fill="rgba(15,23,42,0.28)" stroke="rgba(148,163,184,0.38)" stroke-width="1" stroke-dasharray="3,2" pointer-events="none" data-inset-frame="DC" />`
      );
    }
    {
      const prActive = isPrStatehoodActive(game);
      const f = INSET_TRANSFORMS.PR.frame;
      parts.push(
        `<rect x="${f.x}" y="${f.y}" width="${f.width}" height="${f.height}" rx="${f.rx}" fill="${prActive ? 'rgba(15,23,42,0.28)' : 'rgba(51,65,85,0.22)'}" stroke="${prActive ? 'rgba(148,163,184,0.38)' : 'rgba(100,116,139,0.45)'}" stroke-width="1" stroke-dasharray="3,2" pointer-events="none" data-inset-frame="PR" data-territory="${!prActive}" />`
      );
    }
    return parts.join('');
  }

  // --------------------------------------------------------------------------
  // Gzip Decompression & Per-State Library Fetching (Browser + Node support)
  // --------------------------------------------------------------------------

  async function decompressGzipBuffer(arrayBuffer) {
    if (typeof DecompressionStream === 'function') {
      const stream = new Blob([arrayBuffer]).stream().pipeThrough(new DecompressionStream('gzip'));
      return await new Response(stream).json();
    }
    if (typeof require === 'function') {
      const zlib = require('zlib');
      const buf = zlib.gunzipSync(Buffer.from(arrayBuffer));
      return JSON.parse(buf.toString('utf8'));
    }
    throw new Error('Gzip decompression is unavailable in this environment.');
  }

  async function preloadManifest() {
    if (manifestCache) return manifestCache;
    if (manifestPromise) return manifestPromise;
    manifestPromise = (async () => {
      if (typeof fetch === 'function' && typeof window !== 'undefined' && typeof window.document !== 'undefined') {
        try {
          const resp = await fetch(`${LIBRARY_BASE_PATH}/manifest.json`);
          if (resp.ok) {
            manifestCache = await resp.json();
            return manifestCache;
          }
        } catch (_) { /* fall through to Node fallback if available */ }
      }
      if (typeof require === 'function') {
        try {
          const fs = require('fs');
          const path = require('path');
          const raw = fs.readFileSync(path.join(process.cwd(), LIBRARY_BASE_PATH, 'manifest.json'), 'utf8');
          manifestCache = JSON.parse(raw);
          return manifestCache;
        } catch (_) { /* ignore */ }
      }
      return null;
    })();
    return manifestPromise;
  }

  async function preloadState(stateId) {
    const sid = String(stateId || '').toUpperCase();
    if (!sid) return null;
    if (stateCache.has(sid)) return stateCache.get(sid);
    if (inFlightLoads.has(sid)) return inFlightLoads.get(sid);
    if (failedStates.has(sid)) return null;

    const p = (async () => {
      try {
        let rawObj = null;
        if (typeof fetch === 'function' && typeof window !== 'undefined') {
          const resp = await fetch(`${LIBRARY_BASE_PATH}/${sid}.json.gz`);
          if (!resp.ok) throw new Error(`HTTP ${resp.status} for ${sid}.json.gz`);
          const buf = await resp.arrayBuffer();
          rawObj = await decompressGzipBuffer(buf);
        } else if (typeof require === 'function') {
          const fs = require('fs');
          const path = require('path');
          const zlib = require('zlib');
          const gzPath = path.join(process.cwd(), LIBRARY_BASE_PATH, `${sid}.json.gz`);
          const rawBuf = zlib.gunzipSync(fs.readFileSync(gzPath));
          rawObj = JSON.parse(rawBuf.toString('utf8'));
        }
        if (!rawObj || !rawObj.byEv) {
          failedStates.add(sid);
          return null;
        }
        const prepared = transformStatePayloadIfNeeded(sid, rawObj);
        stateCache.set(sid, prepared);
        return prepared;
      } catch (err) {
        failedStates.add(sid);
        return null;
      } finally {
        inFlightLoads.delete(sid);
      }
    })();

    inFlightLoads.set(sid, p);
    return p;
  }

  function getMaxSeatsForState(stateId) {
    const sid = String(stateId || '').toUpperCase();
    return BIG4_STATES.has(sid) ? 200 : 98;
  }

  function getStrategyVariantIndex(strategyKey) {
    if (strategyKey === 'aggressive_gerrymander') return 2;
    if (strategyKey === 'incumbent_protection' || strategyKey === 'special_master') return 1;
    return 0;
  }

  /**
   * Synchronous lookup from the in-memory decoded cache.
   * Returns an array of { districtNumber, id, stateId, q, cx, cy, pop, ar } or null if not yet cached.
   */
  function getStateDistrictsSync(stateId, seatCount, variantIndex = 0) {
    const sid = String(stateId || '').toUpperCase();
    const cached = stateCache.get(sid);
    if (!cached || !cached.byEv) return null;

    const maxSeats = getMaxSeatsForState(sid);
    const clampedSeats = Math.max(1, Math.min(maxSeats, Math.round(Number(seatCount) || 1)));
    const evKey = String(clampedSeats + 2);
    const variants = cached.byEv[evKey];
    if (!Array.isArray(variants) || variants.length === 0) return null;

    const vIdx = Math.abs(Math.round(Number(variantIndex) || 0)) % variants.length;
    const chosen = variants[vIdx] || variants[0];
    if (!Array.isArray(chosen)) return null;

    return chosen.map((d, idx) => {
      const dNum = Number(d.n || (idx + 1));
      return {
        id: d.id || `${sid}-${dNum}`,
        stateId: sid,
        districtNumber: dNum,
        q: d.q,
        cx: d.cx,
        cy: d.cy,
        pop: d.pop,
        ar: d.ar,
        lean: Number.isFinite(Number(d.lean)) ? Number(d.lean) : undefined,
      };
    });
  }

  async function getStateDistrictsAsync(stateId, seatCount, variantIndex = 0) {
    await preloadState(stateId);
    return getStateDistrictsSync(stateId, seatCount, variantIndex);
  }

  async function preloadStates(stateIds) {
    const unique = Array.from(new Set((stateIds || []).map((s) => String(s || '').toUpperCase()).filter(Boolean)));
    const results = await Promise.all(unique.map((sid) => preloadState(sid)));
    return unique.reduce((acc, sid, i) => {
      if (results[i]) acc[sid] = results[i];
      return acc;
    }, {});
  }

  /**
   * Upgrades an assembled currentHouseMap in place with real district polygons from the
   * 59-state district library (handling variable House sizes + conditional DC/PR statehood).
   * Safe to call repeatedly; skips states already hydrated for the same seat count & variant.
   */
  async function hydrateHouseMapAsync(houseMap, game, options = {}) {
    if (!houseMap || !Array.isArray(houseMap.districts)) return houseMap;

    const dcActive = isDcStatehoodActive(game);
    const prActive = isPrStatehoodActive(game);
    const seatCounts = { ...(houseMap.seats || {}) };

    // Derive seat counts from existing districts if houseMap.seats wasn't populated
    if (Object.keys(seatCounts).length === 0) {
      houseMap.districts.forEach((d) => {
        const sid = d.stateId || String(d.id || '').split('-')[0];
        if (sid) seatCounts[sid] = (seatCounts[sid] || 0) + 1;
      });
    }

    if (dcActive && !seatCounts.DC) seatCounts.DC = Math.max(1, Number(game?.apportionedHouseSeats?.DC || 1));
    if (prActive && !seatCounts.PR) seatCounts.PR = Math.max(1, Number(game?.apportionedHouseSeats?.PR || INSET_TRANSFORMS.PR.defaultSeats));
    if (!dcActive) delete seatCounts.DC;
    if (!prActive) delete seatCounts.PR;

    const targetStates = Object.keys(seatCounts).filter((sid) => Number(seatCounts[sid]) > 0).sort();
    const attempts = {};
    await preloadStates(targetStates);

    const strategyByState = options.strategyByState || game?.redistrictingWarRoom?.selections || {};
    const existingById = new Map(houseMap.districts.map((d) => [d.id, d]));
    const nextDistricts = [];
    let hydratedCount = 0;

    targetStates.forEach((sid) => {
      const seats = Math.max(1, Number(seatCounts[sid]) || 1);
      const vIdx = Number.isFinite(options.variantByState?.[sid])
        ? options.variantByState[sid]
        : getStrategyVariantIndex(strategyByState[sid]);
      const libSlices = getStateDistrictsSync(sid, seats, vIdx);
      attempts[sid] = libSlices?.length === seats ? 'complete' : 'failed';
      if (libSlices && libSlices.length === seats) {
        hydratedCount += 1;
        libSlices.forEach((slice) => {
          const prev = existingById.get(slice.id);
          nextDistricts.push({
            ...(prev || {}),
            id: slice.id,
            stateId: sid,
            districtNumber: slice.districtNumber,
            q: slice.q,
            cx: slice.cx,
            cy: slice.cy,
            name: prev?.name || `District ${slice.districtNumber}`,
            label: prev?.label || slice.id,
            party: prev?.party || 'pending',
            pending: prev ? prev.pending : true,
            population: prev?.population || slice.pop,
            libraryVariant: vIdx,
          });
        });
      } else {
        // Preserve existing polygons if library file unavailable or seat count > max
        houseMap.districts.forEach((d) => {
          if ((d.stateId || String(d.id || '').split('-')[0]) === sid) {
            nextDistricts.push(d);
          }
        });
      }
    });

    if (nextDistricts.length > 0) {
      houseMap.districts = nextDistricts;
      houseMap.totalDistricts = nextDistricts.length;
      houseMap.seats = seatCounts;
      houseMap.districtLibraryHydrated = hydratedCount === targetStates.length;
      houseMap.districtLibraryHydratedStates = hydratedCount;
    }

    // Session-only so a repaired library can be tried after reload.
    Object.defineProperty(houseMap, '_districtAttempts', { value: attempts, configurable: true });
    if (typeof options.onHydrated === 'function') {
      try { options.onHydrated(houseMap); } catch (_) { /* ignore UI callback error */ }
    }
    return houseMap;
  }

  const api = {
    version: '1.1.0',
    LIBRARY_BASE_PATH,
    BIG4_STATES: Array.from(BIG4_STATES),
    CONDITIONAL_INSET_STATES,
    STORED_EXPANDED_STATES,
    INSET_TRANSFORMS,
    PREBAKED_INSET_STATES,
    isDcStatehoodActive,
    isPrStatehoodActive,
    getMapStates,
    renderStatehoodInsetFrames,
    preloadManifest,
    preloadState,
    preloadStates,
    getMaxSeatsForState,
    getStrategyVariantIndex,
    getStateDistrictsSync,
    getStateDistrictsAsync,
    hydrateHouseMapAsync,
    isStateCached: (stateId) => stateCache.has(String(stateId || '').toUpperCase()),
    getCachedStateCount: () => stateCache.size,
    clearCache: () => { stateCache.clear(); failedStates.clear(); },
  };

  // Attach to global/window and wire engine.js's existing loadDistrictSliceFromFile hook
  root.DistrictMapLibrary = api;
  if (root.PartyChairData) {
    root.PartyChairData.DISTRICT_MAP_LIBRARY = api;
  }
  root.loadDistrictSliceFromFile = function loadDistrictSliceFromFile(stateId, seatCount, variantIndex = 0) {
    const cached = getStateDistrictsSync(stateId, seatCount, variantIndex);
    if (cached && cached.length === Math.max(1, Number(seatCount) || 1)) {
      return cached;
    }
    // Kick off non-blocking background preload so subsequent reads are synchronous
    preloadState(stateId);
    return null;
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
