/**
 * Coalition Builder: Party Chair — Core Persistence Module
 * PersistenceCore: 100 MB IndexedDB v2 + Transparent Gzip Compression + Lazy Compaction
 * Stores Autosave (slot 0) and 5 Manual Slots (slots 1..5) in IndexedDB, keeping localStorage < 1 KB.
 */
(function (root) {
  'use strict';

  const SAVE_KEY = 'partyChairGame.save.v1.2.9';
  const PREVIOUS_SAVE_KEY_V127 = 'partyChairGame.save.v1.2.7';
  const PREVIOUS_SAVE_KEY_V1264 = 'partyChairGame.save.v1.2.6.4';
  const PREVIOUS_SAVE_KEY_V1262 = 'partyChairGame.save.v1.2.6.2';
  const PREVIOUS_SAVE_KEY_V1261 = 'partyChairGame.save.v1.2.6.1';
  const PREVIOUS_SAVE_KEY_V126 = 'partyChairGame.save.v1.2.6';
  const PREVIOUS_SAVE_KEY_V1251 = 'partyChairGame.save.v1.2.5.1';
  const PREVIOUS_SAVE_KEY_V125 = 'partyChairGame.save.v1.2.5';
  const PREVIOUS_SAVE_KEY_V124 = 'partyChairGame.save.v1.2.4';
  const PREVIOUS_SAVE_KEY_V123 = 'partyChairGame.save.v1.2.3';
  const PREVIOUS_SAVE_KEY_V122 = 'partyChairGame.save.v1.2.2';
  const PREVIOUS_SAVE_KEY_V121 = 'partyChairGame.save.v1.2.1';
  const PREVIOUS_SAVE_KEY_V120 = 'partyChairGame.save.v1.2.0';
  const PREVIOUS_SAVE_KEY_V111 = 'partyChairGame.save.v1.1.1';
  const PREVIOUS_SAVE_KEY_V110 = 'partyChairGame.save.v1.1.0';
  const PREVIOUS_SAVE_KEY_V103 = 'partyChairGame.save.v1.0.3';
  const PREVIOUS_SAVE_KEY_V102 = 'partyChairGame.save.v1.0.2';
  const PREVIOUS_SAVE_KEY_V101 = 'partyChairGame.save.v1.0.1';
  const PREVIOUS_SAVE_KEY_V100 = 'partyChairGame.save.v1.0.0';
  const PREVIOUS_SAVE_KEY_V193 = 'partyChairGame.save.v19.3';
  const PREVIOUS_SAVE_KEY_V192 = 'partyChairGame.save.v19.2';
  const PREVIOUS_SAVE_KEY_V1911 = 'partyChairGame.save.v19.1.1';
  const PREVIOUS_SAVE_KEY_V1894 = 'partyChairGame.save.v18.9.4';
  const PREVIOUS_SAVE_KEY = 'partyChairGame.save.v18.9.1';
  const PREVIOUS_SAVE_KEY_V188 = 'partyChairGame.save.v18.8';
  const PREVIOUS_SAVE_KEY_V187 = 'partyChairGame.save.v18.7';
  const PREVIOUS_SAVE_KEY_V186 = 'partyChairGame.save.v18.6';
  const PREVIOUS_SAVE_KEY_V185 = 'partyChairGame.save.v18.5';
  const PREVIOUS_SAVE_KEY_V184 = 'partyChairGame.save.v18.4';
  const PREVIOUS_SAVE_KEY_V183 = 'partyChairGame.save.v18.3';
  const PREVIOUS_SAVE_KEY_V182 = 'partyChairGame.save.v18.2';
  const PREVIOUS_SAVE_KEY_V162 = 'partyChairGame.save.v16.2';
  const PREVIOUS_SAVE_KEY_V161 = 'partyChairGame.save.v16.1';
  const PREVIOUS_SAVE_KEY_V160 = 'partyChairGame.save.v16.0';
  const PREVIOUS_SAVE_KEY_V159 = 'partyChairGame.save.v15.9';
  const PREVIOUS_SAVE_KEY_V158 = 'partyChairGame.save.v15.8';
  const PREVIOUS_SAVE_KEY_V157 = 'partyChairGame.save.v15.7';
  const PREVIOUS_SAVE_KEY_V156 = 'partyChairGame.save.v15.6';
  const PREVIOUS_SAVE_KEY_V155 = 'partyChairGame.save.v15.5';
  const PREVIOUS_SAVE_KEY_V154 = 'partyChairGame.save.v15.4';
  const PREVIOUS_SAVE_KEY_V153 = 'partyChairGame.save.v15.3';
  const PREVIOUS_SAVE_KEY_V152 = 'partyChairGame.save.v15.2';
  const PREVIOUS_SAVE_KEY_V151 = 'partyChairGame.save.v15.1';
  const PREVIOUS_SAVE_KEY_V150 = 'partyChairGame.save.v15.0';
  const LEGACY_SAVE_KEY = 'partyChairGame.save.v1';

  const ALL_AUTOSAVE_KEYS = [
    SAVE_KEY,
    PREVIOUS_SAVE_KEY_V127,
    PREVIOUS_SAVE_KEY_V1264,
    PREVIOUS_SAVE_KEY_V1262,
    PREVIOUS_SAVE_KEY_V1261,
    PREVIOUS_SAVE_KEY_V126,
    PREVIOUS_SAVE_KEY_V1251,
    PREVIOUS_SAVE_KEY_V125,
    PREVIOUS_SAVE_KEY_V124,
    PREVIOUS_SAVE_KEY_V123,
    PREVIOUS_SAVE_KEY_V122,
    PREVIOUS_SAVE_KEY_V121,
    PREVIOUS_SAVE_KEY_V120,
    PREVIOUS_SAVE_KEY_V111,
    PREVIOUS_SAVE_KEY_V110,
    PREVIOUS_SAVE_KEY_V103,
    PREVIOUS_SAVE_KEY_V102,
    PREVIOUS_SAVE_KEY_V101,
    PREVIOUS_SAVE_KEY_V100,
    PREVIOUS_SAVE_KEY_V193,
    PREVIOUS_SAVE_KEY_V192,
    PREVIOUS_SAVE_KEY_V1911,
    'partyChairGame.save.v19.0',
    PREVIOUS_SAVE_KEY_V1894,
    PREVIOUS_SAVE_KEY,
    PREVIOUS_SAVE_KEY_V188,
    PREVIOUS_SAVE_KEY_V187,
    PREVIOUS_SAVE_KEY_V186,
    PREVIOUS_SAVE_KEY_V185,
    PREVIOUS_SAVE_KEY_V184,
    PREVIOUS_SAVE_KEY_V183,
    PREVIOUS_SAVE_KEY_V182,
    PREVIOUS_SAVE_KEY_V162,
    PREVIOUS_SAVE_KEY_V161,
    PREVIOUS_SAVE_KEY_V160,
    PREVIOUS_SAVE_KEY_V159,
    PREVIOUS_SAVE_KEY_V158,
    PREVIOUS_SAVE_KEY_V157,
    PREVIOUS_SAVE_KEY_V156,
    PREVIOUS_SAVE_KEY_V155,
    PREVIOUS_SAVE_KEY_V154,
    PREVIOUS_SAVE_KEY_V153,
    PREVIOUS_SAVE_KEY_V152,
    PREVIOUS_SAVE_KEY_V151,
    PREVIOUS_SAVE_KEY_V150,
    'partyChairGame.save.v14.6',
    'partyChairGame.save.v14.5',
    'partyChairGame.save.v14.4',
    'partyChairGame.save.v14.3',
    'partyChairGame.save.v14.2',
    'partyChairGame.save.v14.1',
    'partyChairGame.save.v14',
    'partyChairGame.save.v13',
    'partyChairGame.save.v12',
    'partyChairGame.save.v11',
    'partyChairGame.save.v10',
    'partyChairGame.save.v9',
    'partyChairGame.save.v8',
    'partyChairGame.save.v7',
    'partyChairGame.save.v6',
    'partyChairGame.save.v5',
    'partyChairGame.save.v4',
    'partyChairGame.save.v3',
    'partyChairGame.save.v2',
    LEGACY_SAVE_KEY,
  ].filter((k, idx, arr) => arr.indexOf(k) === idx);

  const SAVE_IDB_NAME = 'CoalitionBuilderSavesDB';
  const SAVE_IDB_VERSION = 3;
  const META_STORE = 'slotMetadata';
  const SAVE_IDB_STORE = 'saveSlots';
  const SAVE_SLOT_COUNT = 5;
  const SAVE_SLOT_PREFIX = 'partyChairGame.save.slot.';

  const MAX_SAVE_RAW_BYTES = 100 * 1024 * 1024; // 100 MB uncompressed ceiling
  const WARN_SAVE_RAW_BYTES = 80 * 1024 * 1024; // 80 MB warning threshold
  const AUTOSAVE_DEBOUNCE_MS = 250;

  let _storagePersistRequested = false;
  let _idbSaveQueue = Promise.resolve();
  let _pendingAutosave = null;
  let _autosaveDebounceTimer = null;
  let _lastAutosaveFlushAt = 0;
  let _lastSaveStatus = {
    ok: false,
    backend: 'idb-v3',
    encoding: null,
    rawBytes: 0,
    compressedBytes: 0,
    sizeWarning: false,
    limitExceeded: false,
    error: null,
    savedAt: null,
  };

  function getGlobalScope() {
    if (typeof window !== 'undefined') return window;
    if (typeof globalThis !== 'undefined') return globalThis;
    return root || {};
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(str);
    }
    if (typeof Buffer !== 'undefined') {
      return new Uint8Array(Buffer.from(str, 'utf8'));
    }
    const arr = new Uint8Array(str.length);
    for (let i = 0; i < str.length; i++) arr[i] = str.charCodeAt(i) & 0xff;
    return arr;
  }

  function decodeUtf8(bytes) {
    const u8 = toUint8Array(bytes);
    if (!u8) return '';
    if (typeof TextDecoder !== 'undefined') {
      return new TextDecoder().decode(u8);
    }
    if (typeof Buffer !== 'undefined') {
      return Buffer.from(u8.buffer, u8.byteOffset, u8.byteLength).toString('utf8');
    }
    let out = '';
    for (let i = 0; i < u8.length; i++) out += String.fromCharCode(u8[i]);
    return out;
  }

  function toUint8Array(input) {
    if (!input) return null;
    if (input instanceof Uint8Array) return input;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    if (Array.isArray(input)) return new Uint8Array(input);
    return null;
  }

  function isCompressionStreamAvailable() {
    const g = getGlobalScope();
    const CS = typeof CompressionStream !== 'undefined' ? CompressionStream : g.CompressionStream;
    const DS = typeof DecompressionStream !== 'undefined' ? DecompressionStream : g.DecompressionStream;
    return typeof CS === 'function' && typeof DS === 'function';
  }

  async function runStreamTransform(transformStream, inputBytes, limit = Infinity) {
    const u8 = toUint8Array(inputBytes);
    const readPromise = (async () => {
      const reader = transformStream.readable.getReader();
      const chunks = [];
      let total = 0;
      while (true) {
        const step = await reader.read();
        if (step.done) break;
        const part = toUint8Array(step.value);
        if (part && part.byteLength > 0) {
          if (total + part.byteLength > limit) {
            reader.cancel().catch(() => {});
            throw new Error('Save exceeds the decompressed size limit.');
          }
          chunks.push(part);
          total += part.byteLength;
        }
      }
      const out = new Uint8Array(total);
      let offset = 0;
      for (let i = 0; i < chunks.length; i++) {
        out.set(chunks[i], offset);
        offset += chunks[i].byteLength;
      }
      return out;
    })();
    const writePromise = (async () => {
      const writer = transformStream.writable.getWriter();
      if (u8 && u8.byteLength > 0) {
        await writer.write(u8);
      }
      await writer.close();
    })();
    const [out] = await Promise.all([readPromise, writePromise]);
    return out;
  }

  async function gzipCompressBytes(inputBytes) {
    const g = getGlobalScope();
    const CS = typeof CompressionStream !== 'undefined' ? CompressionStream : g.CompressionStream;
    if (typeof CS !== 'function') {
      throw new Error('CompressionStream is unavailable');
    }
    return runStreamTransform(new CS('gzip'), inputBytes);
  }

  async function gzipDecompressBytes(inputBytes) {
    const g = getGlobalScope();
    const DS = typeof DecompressionStream !== 'undefined' ? DecompressionStream : g.DecompressionStream;
    if (typeof DS !== 'function') {
      throw new Error('DecompressionStream is unavailable');
    }
    return runStreamTransform(new DS('gzip'), inputBytes, MAX_SAVE_RAW_BYTES);
  }

  function requestPersistentStorageOnce() {
    if (_storagePersistRequested) return;
    _storagePersistRequested = true;
    try {
      if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.persist === 'function') {
        navigator.storage.persist().catch(() => {});
      }
    } catch (_) {}
  }

  async function getStorageEstimateAsync() {
    try {
      if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.estimate === 'function') {
        const est = await navigator.storage.estimate();
        return {
          supported: true,
          usage: Number.isFinite(Number(est?.usage)) ? Number(est.usage) : 0,
          quota: Number.isFinite(Number(est?.quota)) ? Number(est.quota) : null,
        };
      }
    } catch (_) {}
    return { supported: false, usage: null, quota: null };
  }

  // Preserve complete history and active primary fields even near the size limit.
  function compactGameForSave(game) {
    if (!game || typeof game !== 'object') return game;
    const copy = { ...game };

    // Always strip ephemeral runtime caches
    if (copy.forecasters) {
      delete copy.forecasters;
    }
    if (Array.isArray(copy.politicians)) delete copy.statePartyBench;
    if (copy.player) copy.player = { ...copy.player };
    delete copy._forecastCache;
    delete copy._forecastRevision;
    delete copy._deferredDistricts;
    delete copy._forecastOptions;
    delete copy._forecastCacheHits;

    // Clear completed/inactive electionNight state, and ALWAYS strip the heavy ephemeral timeline (rebuilt in ~60ms from lastElection)
    if (copy.electionNight) {
      if (copy.phase !== 'election-night' || copy.electionNight.completed || !copy.electionNight.active) {
        copy.electionNight = null;
      } else if (copy.electionNight.timeline) {
        copy.electionNight = { ...copy.electionNight, timeline: null };
      }
    }

    return copy;
  }

  function updateGlobalSaveStatus(nextStatus) {
    _lastSaveStatus = { ..._lastSaveStatus, ...nextStatus };
    const g = getGlobalScope();
    if (g && typeof g === 'object') {
      g.__saveQuotaError = Boolean(!_lastSaveStatus.ok && _lastSaveStatus.error === 'SAVE_SIZE_LIMIT_EXCEEDED');
      g.__saveSizeWarning = _lastSaveStatus.sizeWarning
        ? {
            rawBytes: _lastSaveStatus.rawBytes,
            warnBytes: WARN_SAVE_RAW_BYTES,
            maxBytes: MAX_SAVE_RAW_BYTES,
          }
        : null;
      g.__saveSizeLimitExceeded = Boolean(_lastSaveStatus.limitExceeded);
    }
    return _lastSaveStatus;
  }

  function getLastSaveStatus() {
    return { ..._lastSaveStatus };
  }

  function captureSnapshot(game) {
    const compacted = compactGameForSave(game);
    return { compacted, jsonStr: JSON.stringify(compacted) };
  }

  async function encodeGameRecordPayload(game, options = {}, snapshot = null) {
    if (!game || typeof game !== 'object') {
      return { ok: false, error: 'INVALID_GAME', rawBytes: 0, compressedBytes: 0, sizeWarning: false };
    }
    const { compacted, jsonStr } = snapshot || captureSnapshot(game);
    const utf8Bytes = encodeUtf8(jsonStr);
    const rawBytes = utf8Bytes.byteLength;
    const sizeWarning = rawBytes >= WARN_SAVE_RAW_BYTES;
    if (rawBytes > MAX_SAVE_RAW_BYTES) {
      updateGlobalSaveStatus({
        ok: false,
        rawBytes,
        compressedBytes: 0,
        sizeWarning: true,
        limitExceeded: true,
        error: 'SAVE_SIZE_LIMIT_EXCEEDED',
      });
      return {
        ok: false,
        error: 'SAVE_SIZE_LIMIT_EXCEEDED',
        rawBytes,
        compressedBytes: 0,
        maxBytes: MAX_SAVE_RAW_BYTES,
        warnBytes: WARN_SAVE_RAW_BYTES,
        sizeWarning: true,
      };
    }

    let encoding = 'json';
    let payload = null;
    let data = jsonStr;
    let compressedBytes = rawBytes;

    if (!options.forceUncompressed && isCompressionStreamAvailable()) {
      try {
        const gzBytes = await gzipCompressBytes(utf8Bytes);
        encoding = 'gzip-json';
        payload = gzBytes;
        data = null;
        compressedBytes = gzBytes.byteLength;
      } catch (_) {
        encoding = 'json';
        payload = null;
        data = jsonStr;
        compressedBytes = rawBytes;
      }
    }

    const savedAt = new Date().toISOString();
    return {
      ok: true,
      compacted,
      encoding,
      payload,
      data,
      rawBytes,
      compressedBytes,
      sizeWarning,
      savedAt,
    };
  }

  async function buildIndexedDBSlotRecord(slotNum, game, label = '', options = {}, snapshot = null) {
    const encoded = await encodeGameRecordPayload(game, options, snapshot);
    if (!encoded.ok) return encoded;
    const g = encoded.compacted;
    const rec = {
      slot: slotNum,
      label: slotNum === 0 ? 'Autosave' : (label || g.player?.name || `Slot ${slotNum}`).trim(),
      savedAt: encoded.savedAt,
      timestamp: Number(g._savedAt || Date.now()),
      version: g.version || '1.2.9',
      year: g.year || 2028,
      phase: g.phase || 'organizing',
      partyName: g.player?.name || 'Party',
      partyColor: g.player?.color || '#3478c8',
      encoding: encoded.encoding,
      rawBytes: encoded.rawBytes,
      compressedBytes: encoded.compressedBytes,
    };
    if (encoded.encoding === 'gzip-json') {
      rec.payload = encoded.payload;
    } else {
      rec.data = encoded.data;
    }
    return { ok: true, record: rec, compacted: g, sizeWarning: encoded.sizeWarning };
  }

  async function decodeSlotRecord(rec) {
    if (!rec || typeof rec !== 'object') return null;
    try {
      if (rec.encoding === 'gzip-json') {
        const rawInput = rec.payload || rec.data;
        const u8 = toUint8Array(rawInput);
        if (!u8 || u8.byteLength === 0) return null;
        const decompressed = await gzipDecompressBytes(u8);
        return JSON.parse(decodeUtf8(decompressed));
      }
      if (rec.encoding === 'json') {
        if (typeof rec.data === 'string') return JSON.parse(rec.data);
        const u8 = toUint8Array(rec.payload || rec.data);
        if (u8) return JSON.parse(decodeUtf8(u8));
      }
      if (rec.game) {
        if (typeof rec.game === 'string') return JSON.parse(rec.game);
        if (typeof rec.game === 'object') return rec.game;
      }
    } catch (_) {
      return null;
    }
    return null;
  }

  function writeLocalMetaPointer(game, slotNum = 0) {
    if (typeof localStorage === 'undefined' || !game || typeof game !== 'object') return;
    try {
      const pointer = {
        _metaPointer: true,
        backend: 'idb-v2',
        activeSlot: Number.isFinite(Number(game._activeSaveSlot)) ? Number(game._activeSaveSlot) : slotNum,
        slot: slotNum,
        version: game.version || '1.2.9',
        year: game.year || 2028,
        partyName: game.player?.name || 'Party',
        savedAt: Number(game._savedAt || Date.now()),
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(pointer));
    } catch (_) {}
  }

  function isMetaPointerObject(parsed) {
    return Boolean(parsed && typeof parsed === 'object' && parsed._metaPointer === true && parsed.backend === 'idb-v2');
  }

  function readLegacyAutosaveDetailsFromLocalStorage(deps = {}) {
    if (typeof localStorage === 'undefined') return { game: null, keysFound: [] };
    const keysFound = [];
    let bestGame = null;
    for (let i = 0; i < ALL_AUTOSAVE_KEYS.length; i++) {
      const key = ALL_AUTOSAVE_KEYS[i];
      let raw = null;
      try { raw = localStorage.getItem(key); } catch (_) { raw = null; }
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        if (isMetaPointerObject(parsed)) continue;
        keysFound.push(key);
        if (!bestGame) {
          if (typeof deps.migrateSave === 'function') bestGame = deps.migrateSave(parsed);
          else if (typeof deps.normalizeGame === 'function') bestGame = deps.normalizeGame(parsed);
          else bestGame = parsed;
        }
      } catch (_) {
        keysFound.push(key);
      }
    }
    return { game: bestGame, keysFound };
  }

  function clearLocalStorageKeys(keys) {
    if (typeof localStorage === 'undefined' || !Array.isArray(keys)) return;
    for (let i = 0; i < keys.length; i++) {
      try { localStorage.removeItem(keys[i]); } catch (_) {}
    }
  }

  function openSavesIndexedDB() {
    return new Promise((resolve) => {
      const g = getGlobalScope();
      const idb = typeof indexedDB !== 'undefined' ? indexedDB : g.indexedDB;
      if (!idb) {
        resolve(null);
        return;
      }
      try {
        const req = idb.open(SAVE_IDB_NAME, SAVE_IDB_VERSION);
        let blocked = false;
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(SAVE_IDB_STORE)) {
            db.createObjectStore(SAVE_IDB_STORE, { keyPath: 'slot' });
            db.createObjectStore(META_STORE, { keyPath: 'slot' });
          } else if (!db.objectStoreNames.contains(META_STORE)) {
            const meta = db.createObjectStore(META_STORE, { keyPath: 'slot' });
            const cursor = req.transaction.objectStore(SAVE_IDB_STORE).openCursor();
            cursor.onsuccess = () => {
              if (!cursor.result) return;
              meta.put(slotMetadata(cursor.result.value));
              cursor.result.continue();
            };
          }
        };
        req.onblocked = () => { blocked = true; resolve(null); };
        req.onsuccess = () => {
          const db = req.result;
          db.onversionchange = () => db.close();
          if (blocked) db.close();
          else resolve(db);
        };
        req.onabort = req.onerror = () => resolve(null);
      } catch (_) {
        resolve(null);
      }
    });
  }

  function slotMetadata({ payload, data, game, ...meta }) {
    return { ...meta, partyName: meta.partyName || game?.player?.name,
      partyColor: meta.partyColor || game?.player?.color,
      year: meta.year || game?.year, phase: meta.phase || game?.phase,
      version: meta.version || game?.version };
  }

  // Commit both copies and their index in one transaction.
  function writeSlots(db, records, remove = null) {
    return new Promise(resolve => {
      let tx;
      try {
        tx = db.transaction([SAVE_IDB_STORE, META_STORE], 'readwrite');
        tx.onabort = tx.onerror = () => resolve(false);
        tx.oncomplete = () => resolve(true);
        const saves = tx.objectStore(SAVE_IDB_STORE);
        const meta = tx.objectStore(META_STORE);
        for (const record of records) {
          saves.put(record);
          meta.put(slotMetadata(record));
        }
        if (remove !== null) {
          saves.delete(remove);
          meta.delete(remove);
        }
      } catch (_) {
        try { tx?.abort(); } catch (_) {}
        resolve(false);
      }
    });
  }

  function putRecordInIndexedDB(db, record) {
    return writeSlots(db, [record]);
  }

  // A failed read must not be mistaken for an empty slot during migration.
  const READ_FAILED = Symbol('read failed');
  function getRecordFromIndexedDB(db, slotNum) {
    return new Promise(resolve => {
      try {
        const store = slotNum == null ? META_STORE : SAVE_IDB_STORE;
        const tx = db.transaction(store, 'readonly');
        tx.onerror = tx.onabort = () => resolve(READ_FAILED);
        const source = tx.objectStore(store);
        const req = slotNum == null ? source.getAll() : source.get(slotNum);
        req.onerror = () => resolve(READ_FAILED);
        tx.oncomplete = () => resolve(req.result || null);
      } catch (_) { resolve(READ_FAILED); }
    });
  }

  function saveFailed() {
    updateGlobalSaveStatus({ ok: false, error: 'SAVE_TRANSACTION_FAILED', limitExceeded: false });
    return false;
  }

  async function saveAutosaveToIndexedDB(game, slot = null, label = '', options = {}, snapshot = null) {
    try {
      requestPersistentStorageOnce();
      const built = await buildIndexedDBSlotRecord(0, game, '', options, snapshot);
      if (!built.ok) return false;
      const rec = built.record;
      const records = [rec];
      if (slot > 0 && slot <= SAVE_SLOT_COUNT && Number.isInteger(slot)) {
        records.push({ ...rec, slot, label: label.trim() || rec.partyName });
      }
      const db = await openSavesIndexedDB();
      if (!db) return saveFailed();
      const committed = await writeSlots(db, records);
      db.close?.();
      if (!committed) return saveFailed();
      writeLocalMetaPointer(built.compacted, slot || 0);
      const { encoding, rawBytes, compressedBytes, savedAt } = rec;
      updateGlobalSaveStatus({ ok: true, backend: 'idb-v3', encoding, rawBytes, compressedBytes,
        sizeWarning: built.sizeWarning, limitExceeded: false, error: null, savedAt });
      return true;
    } catch (_) { return saveFailed(); }
  }

  // Freeze the serialized bytes at flush time, before waiting on an earlier commit.
  function queueSnapshot(game, slot, label, options) {
    let snapshot;
    try { snapshot = captureSnapshot(game); } catch (_) { /* report in queue order */ }
    _idbSaveQueue = _idbSaveQueue.then(() => snapshot
      ? saveAutosaveToIndexedDB(game, slot, label, options, snapshot)
      : saveFailed()).catch(saveFailed);
    return _idbSaveQueue;
  }

  function flushPendingAutosaveNow() {
    if (_autosaveDebounceTimer) {
      clearTimeout(_autosaveDebounceTimer);
      _autosaveDebounceTimer = null;
    }
    const pending = _pendingAutosave;
    _pendingAutosave = null;
    if (!pending) return _idbSaveQueue;
    _lastAutosaveFlushAt = Date.now();

    return queueSnapshot(pending.game, pending.activeSlot);
  }

  async function flushPendingSaves() {
    await flushPendingAutosaveNow();
    try { await _idbSaveQueue; } catch (_) {}
    return getLastSaveStatus();
  }

  function hasIndexedDBSupport() {
    const g = getGlobalScope();
    const idb = typeof indexedDB !== 'undefined' ? indexedDB : g.indexedDB;
    return Boolean(idb && typeof idb.open === 'function');
  }

  function saveGame(game, options = {}) {
    if (!game || typeof game !== 'object') return;
    try {
      const stamped = { ...game, _savedAt: Number(game._savedAt || Date.now()) };
      const activeSlot = Number.isFinite(Number(stamped._activeSaveSlot))
        ? Number(stamped._activeSaveSlot)
        : null;

      if (!hasIndexedDBSupport()) {
        // Environment without IndexedDB (e.g. headless Node localStorage-only harnesses):
        // keep synchronous localStorage fallback so loadGame() continues to work.
        const rawJson = JSON.stringify(compactGameForSave(stamped));
        if (typeof localStorage === 'undefined' || encodeUtf8(rawJson).byteLength > 4_300_000) return saveFailed();
        localStorage.setItem(SAVE_KEY, rawJson);
        updateGlobalSaveStatus({ ok: true, backend: 'localStorage', error: null, limitExceeded: false });
        return;
      }

      _pendingAutosave = { game: stamped, activeSlot };
      const now = Date.now();
      if (options.immediate || (!_autosaveDebounceTimer && (now - _lastAutosaveFlushAt) >= AUTOSAVE_DEBOUNCE_MS)) {
        flushPendingAutosaveNow();
        return;
      }
      if (_autosaveDebounceTimer) {
        clearTimeout(_autosaveDebounceTimer);
      }
      _autosaveDebounceTimer = setTimeout(() => {
        flushPendingAutosaveNow();
      }, AUTOSAVE_DEBOUNCE_MS);
      if (_autosaveDebounceTimer && typeof _autosaveDebounceTimer.unref === 'function') {
        _autosaveDebounceTimer.unref();
      }
    } catch (_) { saveFailed(); }
  }

  function loadGame(deps = {}) {
    try {
      const { game } = readLegacyAutosaveDetailsFromLocalStorage(deps);
      return game || null;
    } catch (_) {
      return null;
    }
  }

  async function loadGameAsync(deps = {}) {
    await flushPendingSaves();
    const { game: lsGame, keysFound } = readLegacyAutosaveDetailsFromLocalStorage(deps);
    const db = await openSavesIndexedDB();
    if (!db) return lsGame;

    const normalizeFn = deps.normalizeGame || ((x) => x);
    const migrateFn = deps.migrateSave || normalizeFn;

    const rec = await getRecordFromIndexedDB(db, 0);
    if (rec === READ_FAILED) { db.close?.(); return lsGame; }
    let idbGame = null;
    let idbRaw = null;
    if (rec) {
      idbRaw = await decodeSlotRecord(rec);
      if (idbRaw) {
        idbGame = migrateFn(idbRaw);
      }
    }

    const idbYr = Number(idbGame?.year || 0);
    const lsYr = Number(lsGame?.year || 0);
    const idbTs = Number(idbGame?._savedAt || rec?.timestamp || (rec?.savedAt ? Date.parse(rec.savedAt) : 0) || 0);
    const lsTs = Number(lsGame?._savedAt || 0);

    const idbIsNewerOrEqual = Boolean(idbGame && (!lsGame || idbYr > lsYr || (idbYr === lsYr && idbTs >= lsTs)));
    const chosen = idbIsNewerOrEqual ? idbGame : lsGame;

    if (!chosen) { db.close?.(); return null; }

    // One-time migration: commit legacy localStorage save (or uncompressed IDB v1 record) into IDB v2,
    // and clear bloated legacy localStorage keys ONLY after IndexedDB commits.
    const needsIdbCommit = !idbIsNewerOrEqual
      || !rec
      || (rec.encoding !== 'gzip-json' && isCompressionStreamAvailable());

    if (needsIdbCommit) {
      const built = await buildIndexedDBSlotRecord(0, chosen, 'Autosave');
      if (built.ok) {
        const committed = await putRecordInIndexedDB(db, built.record);
        if (committed) {
          clearLocalStorageKeys(keysFound);
          writeLocalMetaPointer(chosen, 0);
        }
      }
    } else if (keysFound.length > 0) {
      clearLocalStorageKeys(keysFound);
      writeLocalMetaPointer(chosen, 0);
    }

    db.close?.();
    return chosen;
  }

  function saveSlotKey(slotNum) {
    const n = Math.max(1, Math.min(SAVE_SLOT_COUNT, Math.round(Number(slotNum) || 1)));
    return `${SAVE_SLOT_PREFIX}${n}`;
  }

  function listSaveSlots() {
    const slots = [];
    for (let i = 1; i <= SAVE_SLOT_COUNT; i++) {
      let raw = null;
      try { raw = typeof localStorage !== 'undefined' ? localStorage.getItem(saveSlotKey(i)) : null; } catch (_) {}
      if (!raw) {
        slots.push({ slot: i, empty: true });
        continue;
      }
      try {
        const parsed = JSON.parse(raw);
        const meta = parsed._slotMeta || {};
        const g = parsed.game || parsed;
        const rawBytes = encodeUtf8(raw).byteLength;
        slots.push({
          slot: i,
          empty: false,
          label: meta.label || g.player?.name || `Slot ${i}`,
          partyName: g.player?.name || 'Party',
          partyColor: g.player?.color || '#3478c8',
          year: g.year || 2028,
          phase: g.phase || 'organizing',
          savedAt: meta.savedAt || null,
          version: g.version || '1.2.9',
          encoding: 'legacy-localStorage',
          rawBytes,
          compressedBytes: rawBytes,
          storage: 'localStorage (legacy)',
        });
      } catch (_) {
        slots.push({ slot: i, empty: true, corrupted: true });
      }
    }
    return slots;
  }

  async function listSaveSlotsAsync() {
    await flushPendingSaves();
    const db = await openSavesIndexedDB();
    if (!db) return listSaveSlots();
    const rows = await getRecordFromIndexedDB(db, null);
    db.close?.();
    const fallback = listSaveSlots();
    if (!rows || rows === READ_FAILED) return fallback;
    const bySlot = new Map(rows.map(row => [Number(row.slot), row]));
    return fallback.map((legacy, index) => {
      const rec = bySlot.get(index + 1);
      if (!rec) return legacy;
      return { ...rec, empty: false, label: rec.label || rec.partyName || 'Slot ' + rec.slot,
        storage: rec.encoding === 'gzip-json' ? 'IndexedDB (gzip)' : 'IndexedDB' };
    });
  }

  function saveToSlot(slotNum, game, label = '') {
    if (!game) return false;
    const n = Math.max(1, Math.min(SAVE_SLOT_COUNT, Math.round(Number(slotNum) || 1)));
    return saveToSlotAsync(n, game, label);
  }

  async function saveToSlotAsync(slotNum, game, label = '', options = {}) {
    if (!game) return false;
    flushPendingAutosaveNow();
    const n = Math.max(1, Math.min(SAVE_SLOT_COUNT, Math.round(Number(slotNum) || 1)));
    const stamped = { ...game, _activeSaveSlot: n, _savedAt: Date.now() };
    const committed = await queueSnapshot(stamped, n, label, options);
    if (committed) {
      game._activeSaveSlot = n;
      try { localStorage.removeItem(saveSlotKey(n)); } catch (_) {}
    }
    return committed;
  }

  function loadFromSlot(slotNum, deps = {}) {
    const n = Math.max(1, Math.min(SAVE_SLOT_COUNT, Math.round(Number(slotNum) || 1)));
    const normalizeFn = deps.migrateSave || deps.normalizeGame || ((x) => x);
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(saveSlotKey(n)) : null;
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const loaded = normalizeFn(parsed.game || parsed);
      if (loaded) loaded._activeSaveSlot = n;
      return loaded;
    } catch (_) {
      return null;
    }
  }

  async function loadFromSlotAsync(slotNum, deps = {}) {
    await flushPendingSaves();
    const n = Math.max(1, Math.min(SAVE_SLOT_COUNT, Math.round(Number(slotNum) || 1)));
    const normalizeFn = deps.migrateSave || deps.normalizeGame || ((x) => x);
    const db = await openSavesIndexedDB();
    if (!db) return loadFromSlot(n, deps);

    const rec = await getRecordFromIndexedDB(db, n);
    if (rec === READ_FAILED) { db.close?.(); return null; }
    if (rec) {
      const decoded = await decodeSlotRecord(rec);
      if (decoded) {
        const loaded = normalizeFn(decoded);
        if (loaded) {
          loaded._activeSaveSlot = n;
          // Upgrade uncompressed IDB v1 slot to compressed IDB v2 transparently
          if (rec.encoding !== 'gzip-json' && isCompressionStreamAvailable()) {
            const built = await buildIndexedDBSlotRecord(n, loaded, rec.label || '');
            if (built.ok) await putRecordInIndexedDB(db, built.record);
          }
          try { if (typeof localStorage !== 'undefined') localStorage.removeItem(saveSlotKey(n)); } catch (_) {}
          db.close?.();
          return loaded;
        }
      }
    }

    db.close?.();
    // Fallback one-time migration from legacy localStorage manual slot
    const legacy = loadFromSlot(n, deps);
    if (legacy) {
      const migratedOk = await saveToSlotAsync(n, legacy);
      if (migratedOk) {
        try { if (typeof localStorage !== 'undefined') localStorage.removeItem(saveSlotKey(n)); } catch (_) {}
      }
      return legacy;
    }
    return null;
  }

  function deleteSaveSlot(slotNum) {
    const n = Math.max(1, Math.min(SAVE_SLOT_COUNT, Math.round(Number(slotNum) || 1)));
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(saveSlotKey(n));
      return true;
    } catch (_) {
      return false;
    }
  }

  async function deleteSaveSlotAsync(slotNum) {
    const n = Math.max(1, Math.min(SAVE_SLOT_COUNT, Math.round(Number(slotNum) || 1)));
    flushPendingAutosaveNow();
    _idbSaveQueue = _idbSaveQueue.then(async () => {
      if (hasIndexedDBSupport()) {
        const db = await openSavesIndexedDB();
        if (!db) return false;
        const removed = await writeSlots(db, [], n);
        db.close?.();
        if (!removed) return false;
      }
      return deleteSaveSlot(n);
    }).catch(() => false);
    return _idbSaveQueue;
  }

  async function exportSaveToGzipAsync(game, options = {}) {
    if (!game || typeof game !== 'object') return null;
    const encoded = await encodeGameRecordPayload(game, options);
    if (!encoded.ok) return encoded;
    const g = encoded.compacted;
    const partySlug = String(g.player?.name || 'campaign')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'campaign';
    const year = g.year || 2028;
    const isGz = encoded.encoding === 'gzip-json' && encoded.payload;
    const filename = `party-chair-${partySlug}-${year}${isGz ? '.cbsave.gz' : '.json'}`;
    const bytes = isGz ? encoded.payload : encodeUtf8(encoded.data);
    return {
      ok: true,
      filename,
      mimeType: isGz ? 'application/gzip' : 'application/json',
      bytes,
      byteLength: bytes.byteLength,
      rawBytes: encoded.rawBytes,
      compressedBytes: bytes.byteLength,
      encoding: encoded.encoding,
    };
  }

  async function importSaveFromFileAsync(input, deps = {}) {
    try {
      let jsonStr = '';
      let rawSize;
      let format = 'json';
      let u8 = toUint8Array(input);
      if (typeof input === 'string') {
        jsonStr = input;
      } else if (input && typeof input.arrayBuffer === 'function') {
        const buf = await input.arrayBuffer();
        u8 = new Uint8Array(buf);
      }

      if (u8) {
        const hasGzipMagic = u8.byteLength >= 2 && u8[0] === 0x1f && u8[1] === 0x8b;
        if (hasGzipMagic) {
          format = 'cbsave.gz';
          const rawBytes = await gzipDecompressBytes(u8);
          rawSize = rawBytes.byteLength;
          jsonStr = decodeUtf8(rawBytes);
        } else {
          rawSize = u8.byteLength;
          if (rawSize > MAX_SAVE_RAW_BYTES) throw new Error('Save exceeds size limit.');
          jsonStr = decodeUtf8(u8);
        }
      }

      if (!jsonStr || !jsonStr.trim()) {
        return { ok: false, error: 'Empty save file.' };
      }

      rawSize ??= encodeUtf8(jsonStr).byteLength;
      if (rawSize > MAX_SAVE_RAW_BYTES) throw new Error('Save exceeds size limit.');
      const parsed = JSON.parse(jsonStr);
      const candidate = (parsed && typeof parsed === 'object' && parsed._exportFormat === 'coalition-builder-save-backup' && parsed.game)
        ? parsed.game
        : parsed;

      if (!candidate || typeof candidate !== 'object' || (!candidate.player && !candidate.playerParty)) {
        return { ok: false, error: 'File does not contain a valid Party Chair campaign save.' };
      }

      const g = getGlobalScope();
      const sm = g.SaveMigrations || (typeof require === 'function' ? (() => { try { return require('./save-migrations.js'); } catch (_) { return null; } })() : null);
      delete candidate._activeSaveSlot;
      const normalize = deps.migrateSave || deps.normalizeGame || sm?.migrateSaveObject || (x => x);
      const migrated = normalize(candidate);
      if (!migrated || typeof migrated !== 'object') return { ok: false, error: 'Campaign normalization failed.' };
      delete migrated._activeSaveSlot;

      return {
        ok: true,
        game: migrated,
        format,
        rawBytes: rawSize,
      };
    } catch (err) {
      return { ok: false, error: `Import failed: ${err?.message || 'Invalid save archive'}` };
    }
  }

  // Flush debounced IndexedDB saves on pagehide if supported
  try {
    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('pagehide', () => { flushPendingAutosaveNow(); });
    }
  } catch (_) {}

  const PersistenceCore = {
    SAVE_KEY,
    ALL_AUTOSAVE_KEYS,
    SAVE_IDB_NAME,
    SAVE_IDB_VERSION,
    SAVE_IDB_STORE,
    SAVE_SLOT_COUNT,
    SAVE_SLOT_PREFIX,
    MAX_SAVE_RAW_BYTES,
    WARN_SAVE_RAW_BYTES,
    AUTOSAVE_DEBOUNCE_MS,
    requestPersistentStorageOnce,
    getStorageEstimateAsync,
    getLastSaveStatus,
    compactGameForSave,
    encodeGameRecordPayload,
    decodeSlotRecord,
    openSavesIndexedDB,
    saveAutosaveToIndexedDB,
    flushPendingSaves,
    saveGame,
    loadGame,
    loadGameAsync,
    saveSlotKey,
    listSaveSlots,
    listSaveSlotsAsync,
    saveToSlot,
    saveToSlotAsync,
    loadFromSlot,
    loadFromSlotAsync,
    deleteSaveSlot,
    deleteSaveSlotAsync,
    exportSaveToGzipAsync,
    importSaveFromFileAsync,
  };

  if (typeof window !== 'undefined') window.PersistenceCore = PersistenceCore;
  if (typeof root !== 'undefined' && root) root.PersistenceCore = PersistenceCore;
  if (typeof module !== 'undefined' && module.exports) module.exports = PersistenceCore;
})(typeof globalThis !== 'undefined' ? globalThis : this);
