'use strict';
const fs = require('fs'), vm = require('vm'), assert = require('node:assert/strict');
const context = vm.createContext({ console, atob, btoa, Blob, Response, DecompressionStream, setTimeout, clearTimeout });
context.window = context;
// Game creation seeds the simulation from the clock. Keep boundary cases reproducible.
vm.runInContext('Date.now = () => 1800000000000', context);
for (const [, file] of fs.readFileSync('index.html', 'utf8').matchAll(/<script src="([\w.-]+\.js)/g)) {
  if (file === 'app.js') break;
  vm.runInContext(fs.readFileSync(file, 'utf8'), context, { filename: file });
}
const E=context.PartyChairEngine,D=context.PartyChairData, q=id=>D.OVERALL_PRIORITY_QUESTS.find(q=>q.id===id);
const g=E.createGame({baseTemplateId:'green',seed:12345});
const accept = (game,id) => E.applyQuestAcceptanceBonus(game,id);
const reward = (game,id,outcome = {}) => E.applyQuestCompletionRewards(game,[id],outcome);
const complete = (game,id,outcome) => E.evaluateQuestCompletionAtElection(
  { ...game, priorities: { main: [id] } },outcome).completed;
const lock = (game,offeredQuestIds,selectedQuestIds = offeredQuestIds) =>
  E.takeAction({ ...game, priorities: { ...game.priorities, offeredQuestIds } }, 'lock-priorities', { selectedQuestIds });

const funding = 'cross-5pct-funding', debate = 'shatter-15pct-debate', ballot = 'secure-50-state-ballot';
const previous = { ...g, elections: [
  { type: 'presidential', nationalVote: { green: 5 } }, { type: 'midterm', nationalVote: { green: 1 } },
] };
assert.equal(q(funding).checkEligibility(previous), false);
const locked = lock(previous,[funding,debate,'turnout-engine'],[funding, 'fundraising', 'turnout-engine','turnout-engine']);
assert.deepEqual([...locked.priorities.main], ['turnout-engine']);
assert.equal(locked.mediaBlackoutDragReduction, undefined);
assert.equal(E.takeAction(locked,'lock-focus-priorities',{selectedQuestIds:[funding]}).priorities.main[0], 'turnout-engine');
const factions = D.activePriorityFactions(locked);
assert.ok(factions.length && locked.minimumFactionHappiness < 65);
const recovered = { ...locked, factionHappiness: Object.fromEntries(factions.map(f => [f.id,80])) };
assert.equal(q('turnout-engine').checkCompletion(recovered), false);
assert.equal(E.turnout({ ...g, nationalBaseTurnoutLift: 2 },g.player,D.STATES[0]) - E.turnout(g,g.player,D.STATES[0]), 2);
const partial = accept(g,funding);
assert.ok(E.getMediaVisibilityProfile(partial).earnedMediaMultiplier > E.getMediaVisibilityProfile(g).earnedMediaMultiplier);
assert.equal(E.getMediaVisibilityProfile(reward(g,debate)).mediaBlackout, false);
assert.equal(complete({ ...g,peakNationalPollShare:15 },debate,{ nationalVote: { green: 1 } }), true);
const reduced = accept(g,ballot);
assert.equal(E.calculatePetitionCost(reduced,'TX').cost, Math.round(E.calculatePetitionCost(g,'TX').cost * 75) / 100);
assert.equal(D.priorityBallotCount({ ...g, ballotAccess: {}, ballotRetentionLockedCycles: 1 }), 50);
assert.equal(E.takeAction(reduced,'chapter',{ stateId:'TX' }).treasury, reduced.treasury - 0.75);
const regional = { type:'midterm', presidentialResults:{AL:{shares:{green:40}}},
  senate:[{stateId:'AL',shares:{green:15}}], governors:[{stateId:'AL',shares:{green:20}}],
  stateHouseSeatCounts:{AL:{green:3}},stateSenateSeatCounts:{AL:{green:2}} };
const bastion = 'carve-regional-bastion';
assert.equal(complete(g,bastion,regional),true);
assert.equal(complete(g,bastion,{...regional,governors:[]}),false);
assert.ok(E.hasRegionalSpillover(reward(g,bastion,regional),'green','MS').active);

const tied = {people:50,heritage:50};
const hung = E.detectHungChambers({...g,governingParty:'people'}, {people:217,heritage:216,green:2},tied,
  {PA:{total:100,people:49,heritage:49,green:2}}, {PA:{total:50,seatsByParty:{people:24,heritage:24,green:2}}});
assert.equal(hung.senateHung,false);
assert.equal(hung.playerKingmakerHouse,true);
assert.equal(new Set(hung.hungStateChambers.map(n=>n.id)).size,2);
const talks = {...g,pendingKingmakerNegotiations:hung.negotiations,extraCoalitionConcessions:1};
const agreement = E.resolveKingmakerNegotiation(talks,{ chamber:'house',partner:'people',concession:'gavels' });
assert.equal(agreement.extraCoalitionConcessions,0);
assert.ok(agreement.government.proposals.some(p=>p.agreementId===agreement.kingmakerAgreements.at(-1).id));
assert.equal(E.resolveKingmakerNegotiation(talks,{chamber:'house',partner:'independent'}).extraCoalitionConcessions,1);
const tier2 = {...g, partyTiers:{...g.partyTiers,green:2},seats:0,sittingMembers:[]};
assert.equal(q('poach-sitting-lawmaker').checkEligibility(tier2),true);
assert.equal(E.poachingHappinessLimit(accept(tier2,'poach-sitting-lawmaker'),{party:'people'}),48);
const first = 'win-first-electoral-votes';
const boosted = accept(g,first);
const strong = D.STATES.find(s=>s.id===boosted.singleStrongestStateId);
assert.ok(E.supportByState(boosted,strong).player > E.supportByState(g,strong).player);
const split = reward(g,first,{presidential:{byState:{ME:{winner:'people',evByParty:{green:1}}}}});
assert.ok(split.wastedVoteStates.includes('ME'));
assert.equal(E.computeStrategicVotingDefection(split,'green','ME','presidential',3).defectionRate,0);
const deadlock = 'force-12th-amendment-deadlock';
assert.equal(accept(g,deadlock).priorityBattlegrounds.length,3);
const contingent = E.resolveContingentElection({...reward(g,deadlock),pendingContingentElection:{}},{endorseParty:'people'});
assert.equal(contingent.coalitionCabinetPosts.cabinet_state,'green');
assert.ok(contingent.government.proposals.some(p=>p.source==='Contingent election'));
const overtaken = reward(g,'overtake-major-party',{nationalVote:{people:40,green:32,heritage:28}});
assert.equal(E.getPartyInstitutionalTier(overtaken,'green'),5);
const before=g.voterModel.states[0].affiliations, after=overtaken.voterModel.states[0].affiliations;
assert.equal(after.green-before.green,Math.floor(before.heritage*.15));
assert.equal(before.heritage-after.heritage,after.green-before.green);
assert.equal(before.people,after.people);

const dem=E.createGame({baseTemplateId:'people',seed:12345});
const crack='crack-opponent-stronghold';
const targets=E.hostilePriorityRaces(dem,5);
assert.ok(targets.some(r=>r.id==='house:AL-1'));
assert.ok(!targets.some(r=>r.id==='senate:CA'));
const targeted=lock({...dem,customPriorityTracking:{[crack]:{targetId:'house:AL-1'}}},[crack]);
const result = {districts:[{districtId:'AL-1',stateId:'AL',partyId:'player'}]};
assert.ok(complete(targeted,crack,result));
assert.ok(!complete(targeted,crack,{districts:[{districtId:'AL-2',stateId:'AL',partyId:'player'}]}));
const shifted=reward(targeted,crack);
assert.equal(E.hostilePriorityRaces(shifted,5).find(r=>r.id==='house:AL-1').hostile,32.5);
assert.equal(E.hostilePriorityRaces(dem,5).find(r=>r.id==='house:AL-1').hostile,34);

const c=E.createGame({isCustom:true,customOrigin:'major_schism',schismParentPartyId:'heritage',foundingStateId:'TX',seed:12});
const migrated=reward(c,'outpoll-former-home');
assert.ok(migrated.voterModel.states[0].affiliations.player > c.voterModel.states[0].affiliations.player);
const spoiler='prove-not-a-spoiler';
const prior={...c,customPriorityTracking:{spoiledRaceIds:['house:AL-2']}};
assert.equal(complete(prior,spoiler,result),false);
const home='build-home-state-fortress';
const homeResult={type:'midterm',governors:[{stateId:'TX',shares:{player:25}}],stateSenateSeatCounts:{TX:{total:31,player:16}}};
assert.equal(complete(c,home,homeResult),true);
assert.equal(complete(c,home,{...homeResult,stateSenateSeatCounts:{TX:{total:31,player:15}}}),false);
const promoted=['AL-1','AL-2'].map(id=>({id,partyId:'player',raceId:'house:'+id,isStateLegStandout:true}));
const winners=context.V0185PlaytestFixes.normalizeOutcomeForQuests({...c,recruitedCandidates:promoted,
  primaryResults:promoted.map(r=>({...r,winnerId:r.id}))},
  {districts:promoted.map(r=>({stateId:'AL',districtId:r.id,partyId:'player'}))});
assert.equal(q('homegrown-bench').checkCompletion(c,winners),true);
const fame=reward({...c,sittingMembers:promoted.map(r=>({...r,party:'player',fame:60}))},'homegrown-bench',winners);
assert.equal(fame.sittingMembers[0].fame,65);

// A mixed result must keep each card's rewards separate and preserve deposits through both caps.
const run = E.createGame({baseTemplateId:'green',seed:12345});
run.treasury=240;
run.priorities.main=run.priorities.lockedMainPriorities=[debate,funding,ballot];
run.priorities.handLocked=true;
for (const st of run.voterModel.states) {
  run.ballotAccess.green.presidential[st.stateId]=true;
  st.affiliations.green=Math.round(st.representedVoters*.145);
}
const election=E.resolveVersion01GeneralElection(run);
assert.equal(election.lastElection.questOutcome.completed,false);
assert.equal(election.lastElection.questOutcome.ppAwarded,0);
assert.equal(election.lastElection.questOutcomes[1].completed,true);
assert.equal(election.priorityTreasuryDeposits,123.5);
const tier=E.getPartyInstitutionalTier(election,'green');
assert.equal(tier,3);
assert.equal(election.treasury,173.5);
assert.equal(election.fundingRetentionStates.length,15);
assert.ok(election.fundingRetentionStates.every(id=>election.retainedBallotStates.green.includes(id)));
assert.equal(election.ballotRetentionLockedCycles,2);
const next=E.startNextCycle({...election,phase:'complete'});
assert.equal(next.year,2030);
assert.ok(next.treasury>=123.5);
assert.equal(next.priorityTreasuryDeposits,0);
assert.equal(next.peakNationalPollShare,undefined);
assert.equal(next.ballotRetentionLockedCycles,2);
assert.ok(next.priorities.offeredQuestIds.length);

// Winning a primary alone cannot count as a promotion. Follow two candidates through certification.
let merger = E.createGame({isCustom:true,customOrigin:'civic_reform',selectedFactionIds:['grn_yimby'],seed:12});
const seal = q('seal-the-merger');
assert.ok(seal.checkEligibility(merger));
assert.ok(!seal.checkEligibility({...merger,year:2030}));
assert.ok(!seal.checkCompletion({...merger,boltedFactionIds:['grn_yimby']},{}));
merger.stateLegStandouts.player = [1,2].map(n => ({
  id:'standout'+n,name:'Nominee '+n,stateId:'AL',fame:69,quality:7,party:'player',office:'stateLeg'
}));
for (const n of [1,2]) {
  merger=E.takeAction(merger,'promote-state-legislator',{
    memberId:'standout'+n,targetOffice:'house',raceId:'house:AL-'+n
  });
}
merger.priorities.main=merger.priorities.lockedMainPriorities=['homegrown-bench','seal-the-merger'];
merger.priorities.handLocked=true;
merger.founderLegacy.postSuccessionCyclePending=true;
merger.districtCampaigns={'AL-1':90,'AL-2':90};
merger.primaryResults=merger.recruitedCandidates.map(r=>({...r,winnerId:r.id,winnerName:r.name}));
assert.equal(complete(merger,'homegrown-bench',{}),false);
const debut=E.resolveVersion01GeneralElection(merger);
assert.equal(debut.founderLegacy.postSuccessionCyclePending,false);
assert.equal(debut.customPriorityTracking.promotedStandoutsCount,2);
assert.equal(debut.customPriorityTracking.debutOfficesCount,D.priorityOffices(debut));
for (const id of ['standout1','standout2']) {
  const winner=debut.sittingMembers.find(m=>m.id===id);
  assert.equal(winner.party,'player');
  assert.equal(winner.fame,74);
}
assert.ok(q('beat-sophomore-slump').checkEligibility({...debut,year:2030,sittingMembers:[]}));
assert.ok(!q('beat-sophomore-slump').checkCompletion({...debut,year:2030,sittingMembers:[]},{}));
console.log('Wave 2 Priority checks passed.');
