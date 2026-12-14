/**
 * Test Suite for REQ-255: Targetable Opponent Stronghold Dropdown Qualification Indicator
 * Target: scripts/test-v0163-stronghold-qualifier.cjs
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

console.log('Testing REQ-255 Targetable Opponent Stronghold Dropdown Qualification Indicator...\n');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (!condition) {
    console.error(`  ❌ FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  passedTests++;
  console.log(`  ✅ PASS: ${message}`);
}

const mockAppElement = {
  innerHTML: '',
  classList: { toggle: () => {}, add: () => {}, remove: () => {}, contains: () => false },
  insertAdjacentHTML: () => {},
  addEventListener: () => {},
};

const mockDocument = {
  querySelectorAll: () => [],
  querySelector: () => mockAppElement,
  getElementById: () => mockAppElement,
  addEventListener: () => {},
};

const mockLocalStorage = {
  store: {},
  getItem(k) { return this.store[k] || null; },
  setItem(k, v) { this.store[k] = String(v); },
  removeItem(k) { delete this.store[k]; },
};

const sandbox = {
  GovernmentUI: { bind() {} },
  window: {},
  document: mockDocument,
  localStorage: mockLocalStorage,
  console: console,
  setTimeout: setTimeout,
  clearTimeout: clearTimeout,
  Math: Math,
  JSON: JSON,
  Number: Number,
  String: String,
  Array: Array,
  Object: Object,
  Boolean: Boolean,
  parseInt: parseInt,
  parseFloat: parseFloat,
  isNaN: isNaN,
  isFinite: isFinite,
  Date: Date,
  Set: Set,
  Map: Map,
  Uint8Array: Uint8Array,
  atob: (str) => Buffer.from(str, 'base64').toString('binary'),
  btoa: (str) => Buffer.from(str, 'binary').toString('base64'),
  Blob: globalThis.Blob,
  DecompressionStream: globalThis.DecompressionStream,
  Response: globalThis.Response,
};
sandbox.window = sandbox;
sandbox.window.document = mockDocument;

const ctx = vm.createContext(sandbox);

function loadScript(relPath) {
  const code = fs.readFileSync(path.resolve(__dirname, '..', relPath), 'utf8');
  vm.runInContext(code, ctx, { filename: relPath });
}

[
  'data.js',
  'factions-0.15.js',
  'scenario-2028.js',
  'issues-0.2.1.js',
  'maps-0.3.js',
  'state-house-data-0.5.js',
  'voter-model-0.5.js',
  'demographics-0.9.js',
  'political-trends-system.js',
  'v07-scaffolding.js',
  'party-systems-data.js',
  'party-systems-coalition.js',
  'party-systems-robots.js',
  'party-systems-engine.js',
  'party-systems-ui.js',
  'engine.js',
  'app.js',
].forEach(loadScript);

(async () => {
  if (sandbox.window.PartyChairData?.VERSION_03_MAPS_READY) {
    await sandbox.window.PartyChairData.VERSION_03_MAPS_READY;
  }
  await new Promise((r) => setTimeout(r, 50));

  const renderSelector = sandbox.window.renderTargetTerritorySelectorMarkup || sandbox.window.PartyChairApp?.renderTargetTerritorySelectorMarkup;
  assert(typeof renderSelector === 'function', 'renderTargetTerritorySelectorMarkup is exported and callable');

  const game = {
    player: { id: 'player', baseTemplateId: 'people' },
    priorities: { handLocked: false },
    activeSenateRaces: ['AL','CA'],
    activeGubernatorialStates: ['AL'],
    currentHouseMap: { districts: [
      { id: 'AL-1', stateId: 'AL', lean: -5 },
      { id: 'AL-2', stateId: 'AL', lean: -4.99 },
      { id: 'CA-1', stateId: 'CA', lean: 10 },
    ] },
  };
  const quest = sandbox.PartyChairData.OVERALL_PRIORITY_QUESTS.find(q => q.id === 'crack-opponent-stronghold');
  const html = renderSelector(game, quest, 'house:AL-1');
  assert(html.includes('<select'), 'Selector renders for a targetable Priority');
  assert(html.includes('value="house:AL-1" selected'), 'Exact threshold district is selectable by race ID');
  assert(!html.includes('house:AL-2'), 'District just under the threshold is excluded');
  assert(html.includes('senate:AL') && html.includes('governor:AL'), 'Statewide races remain distinct');
  assert(!html.includes('senate:CA') && !html.includes('house:CA-1'), 'Friendly lean is excluded');
  const fortress = sandbox.PartyChairData.OVERALL_PRIORITY_QUESTS.find(q => q.id === 'crack-opponents-fortress');
  assert(!renderSelector(game, fortress).includes('house:AL-1'), 'Fortress has a higher threshold');
  game.player.baseTemplateId = 'heritage';
  game.priorities.handLocked = true;
  const reversed = renderSelector(game, fortress, 'house:CA-1');
  assert(reversed.includes('house:CA-1') && !reversed.includes('senate:AL'), 'Hostility reverses with player party');
  assert(reversed.includes('disabled'), 'Selector locks with the hand');

  console.log(`\n✅ All REQ-255 stronghold qualifier checks passed (${passedTests}/${totalTests} assertions).`);
  process.exit(0);
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
