const assert = require('node:assert/strict');
const desk = require('../election-night-engine.js');
const maps = require('../district-library-loader.js');
const saves = require('../persistence-core.js');

async function run() {
  const race = { id: 'test', raceKind: 'senate', finalWinner: 'people', callMinutes: 10,
    closeMinutes: 5, endMinutes: 12, finalWinningMargin: 1 };
  const timeline = { year: 2028, seed: 7, end: 540, totalSenateSeats: 136, totalHouseSeats: 501,
    senateHoldovers: { people: 68, heritage: 67 }, houseHoldovers: { people: 249, heritage: 250 },
    races: [race, { ...race, raceKind: 'house' }] };
  const odds = desk.computeLiveDeskForecast(timeline, 0).senate.majorityOdds;
  assert.ok(odds.people > 25 && odds.people < 75);
  const final = desk.computeLiveDeskForecast(timeline, 540);
  assert.equal(final.senate.medianSeatsDem, 69);
  assert.equal(final.senate.majorityOdds.people, 100);
  assert.equal(final.house.majorityOdds.hung, 100);
  for (const raceKind of ['president', 'house', 'senate']) {
    const result = desk.evaluateElectionNightAt({
      ...timeline, playerName: 'Civic Alliance', isPresidential: raceKind === 'president',
      totalHouseSeats: 1, totalSenateSeats: 1, houseHoldovers: {}, senateHoldovers: {},
      races: [{ ...race, raceKind, finalWinner: 'player', ev: raceKind === 'president' ? 300 : 0 }],
    }, 540);
    assert.match(result.breakingCall.headline, /Civic Alliance/);
  }

  const map = { seats: { ZZ: 1 }, districts: [{ id: 'ZZ-1', stateId: 'ZZ' }] };
  await maps.hydrateHouseMapAsync(map, {});
  assert.equal(map._districtAttempts.ZZ, 'failed');
  assert.equal(map.districts[0].id, 'ZZ-1');
  assert.ok(!JSON.stringify(map).includes('_districtAttempts'));

  const game = { year: 2032, player: { name: 'Civic Alliance' } };
  for (const failure of ['blocked', 'abort', 'error']) {
    global.indexedDB = {
      open() {
        const req = {};
        queueMicrotask(() => {
          if (failure === 'blocked') return req.onblocked();
          req.result = {
            transaction() {
              const tx = { objectStore: () => ({ put() {} }) };
              queueMicrotask(() => tx['on' + failure]());
              return tx;
            },
          };
          req.onsuccess();
        });
        return req;
      },
    };
    const timeout = setTimeout(() => { throw Error('Unsettled ' + failure); }, 1500);
    assert.equal(await saves.saveToSlotAsync(2, game), false);
    clearTimeout(timeout);
    assert.equal(saves.getLastSaveStatus().ok, false);
    assert.equal(game._activeSaveSlot, undefined);
  }
  console.log('Wave 2 election night, missing districts and failed save checks passed.');
}
run().catch(error => { console.error(error); process.exitCode = 1; });
