import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {normalizePlayers} from '../src/games/core/players.js';
import {simulatorCards} from '../src/features/simulatorCards.js';
import {simulatorPacks,packOdds,packPools,openSimulatorPack} from '../src/features/simulatorPacks.js';
import {playerPrice,sellPrice} from '../src/features/playerEconomy.js';
import {playerOVR} from '../src/features/playerRatings.js';
import {initialClub,clubAction} from '../src/features/clubSimulator.js';
const catalogue=readFile(new URL('../public/game-data/players.json',import.meta.url),'utf8').then(s=>simulatorCards(normalizePlayers(JSON.parse(s))));
test('80+ pack keeps its original price and exact odds; all pack pools honour guarantees',async()=>{
 const players=await catalogue,pack=simulatorPacks.find(p=>p.id==='80');assert.equal(pack.price,10000);
 assert.deepEqual(packOdds(pack).map(p=>p.weight),[70,20,5,3.5,1,.4,.1]);
 for(const pack of simulatorPacks){const tiers=packPools(pack,players);assert.ok(Math.abs(tiers.reduce((n,t)=>n+t.weight,0)-100)<1e-9);for(const tier of tiers){assert.ok(tier.players.length,`${pack.id} ${tier.min}`);for(const p of tier.players)assert.ok(playerOVR(p)>=pack.minimum&&playerOVR(p)>=tier.min&&playerOVR(p)<=tier.max);}}
});
test('pack charges once and allows exactly one claim after revealing five options',async()=>{
 const players=await catalogue,club={...initialClub(players),coins:1000000};
 const result=openSimulatorPack(club,'80',players,()=>0);assert.equal(result.error,undefined);let next=result.state;
 assert.equal(next.lastPack.cards.length,5);assert.ok(next.lastPack.cards.every(c=>!c.revealed));
 assert.equal(next.coins,club.coins-10000);assert.deepEqual(next.owned,club.owned);
 assert.equal(clubAction(next,{type:'choose-pack',index:0},players).error,'locked');
 assert.equal(clubAction(next,{type:'finish-pack'},players).error,'locked');
 assert.equal(openSimulatorPack(next,'80',players).error,'locked');
 assert.equal(openSimulatorPack({...club,coins:0},'80',players).error,'notEnoughCoins');
 for(let i=0;i<5;i++){const before=next.coins;next=clubAction(next,{type:'reveal-pack',index:i},players).state;assert.equal(next.coins,before);}
 assert.ok(next.lastPack.cards.every(c=>c.revealed));assert.equal(openSimulatorPack(next,'80',players,()=>0).error,'locked');
 next=clubAction(next,{type:'choose-pack',index:0},players).state;
 assert.equal(next.lastPack.selectedIndex,0);assert.ok(next.owned.includes(next.lastPack.cards[0].playerId));
 const finished=clubAction(next,{type:'finish-pack'},players).state;assert.equal(finished.lastPack,null);assert.deepEqual(finished.owned,next.owned);assert.equal(finished.coins,next.coins);
 assert.equal(next.owned.length,club.owned.length+1);
 assert.ok(next.lastPack.cards.slice(1).every(c=>!next.owned.includes(c.playerId)));
 assert.equal(clubAction(next,{type:'choose-pack',index:1},players).error,'locked');
 assert.equal(openSimulatorPack(next,'80',players,()=>0).error,undefined);
 const restored=JSON.parse(JSON.stringify(next));assert.deepEqual(restored.lastPack,next.lastPack);
 assert.ok(sellPrice(next,players.find(p=>p.id===next.lastPack.cards[0].playerId))>0);
});
test('same OVR has individual prices and training never changes the market valuation',async()=>{
 const players=await catalogue,pele=players.find(p=>p.fullName==='Pelé'&&p.cardEdition==='legendary'),ronaldo=players.find(p=>p.fullName==='Cristiano Ronaldo'&&p.cardEdition==='legendary');
 assert.equal(playerOVR(pele),100);assert.equal(playerOVR(ronaldo),100);assert.notEqual(playerPrice(pele),playerPrice(ronaldo));
 const club={...initialClub(players),owned:[pele.id],coins:1000000};const price=playerPrice(pele),trained=clubAction(club,{type:'train',id:pele.id},players).state;
 assert.equal(trained.training[pele.id],1);assert.equal(playerPrice(pele),price);
 assert.ok(playerPrice({...pele,cardOverall:95})<price);
});

test('all requested pack prices are exact, with additional packs available',async()=>{
 const prices={'50':1000,'60':4000,'70':6000,'80':10000,'85':20000,'90':50000,'95':65000,'97':110000,ballon:35000,ballon100:75000,ballon103:115000};
 for(const [id,price]of Object.entries(prices)){const pack=simulatorPacks.find(p=>p.id===id);assert.equal(pack.originalPrice,price);assert.equal(pack.price,Math.round(price*(100-pack.discount)/100));}
 assert.ok(simulatorPacks.length>Object.keys(prices).length);
 const players=await catalogue;for(const p of players)assert.ok(playerPrice(p)<=170000,p.fullName);
});

test('mixed event packs include both editions and charge the discounted amount',async()=>{
 const players=await catalogue,club={...initialClub(players),coins:1000000};
 for(const pack of simulatorPacks.filter(p=>p.event==='mixed'&&!p.walkout)){
  const pools=packPools(pack,players),editions=new Set(pools.flatMap(t=>t.players.map(p=>p.cardEdition)));
  assert.deepEqual([...editions].sort(),['ballondor','rivals']);
  assert.equal(pack.price,Math.round(pack.originalPrice*(100-pack.discount)/100));
  const result=openSimulatorPack(club,pack.id,players,()=>0);assert.equal(result.error,undefined);
  assert.equal(result.state.coins,club.coins-pack.price);
 }
});

test('walkout pack uses the same discounted pricing and automatically awards one player, including duplicates',async()=>{
 const players=await catalogue,club={...initialClub(players),coins:1000000};
 const pack=simulatorPacks.find(p=>p.id==='walkout-mixed95'),pick=simulatorPacks.find(p=>p.id==='mixed95');
 assert.equal(pack.originalPrice,pick.originalPrice);assert.equal(pack.price,pick.price);
 const result=openSimulatorPack(club,pack.id,players,()=>0);assert.equal(result.error,undefined);
 assert.equal(result.state.coins,club.coins-pack.price);assert.equal(result.state.lastPack.cards.length,1);
 const card=result.state.lastPack.cards[0];assert.ok(result.state.owned.includes(card.awardedId));
 assert.equal(openSimulatorPack(result.state,pack.id,players,()=>0).error,'locked');
 const ready=clubAction(result.state,{type:'reveal-pack',index:0},players).state;
 const finished=clubAction(ready,{type:'finish-pack'},players).state;assert.equal(finished.lastPack,null);assert.deepEqual(finished.owned,ready.owned);assert.equal(finished.coins,ready.coins);
 const second=openSimulatorPack(ready,pack.id,players,()=>0);assert.equal(second.error,undefined);
 assert.ok(second.state.lastPack.cards[0].duplicate);assert.notEqual(second.state.lastPack.cards[0].awardedId,card.awardedId);
});

test('Black Friday excludes 50-80 packs and offers 30, 40 and 50 percent on the rest',()=>{
 for(const pack of simulatorPacks){
  assert.equal(pack.price,Math.round(pack.originalPrice*(100-pack.discount)/100));
  if(!pack.event&&pack.minimum<=80){assert.equal(pack.discount,0);assert.equal(pack.price,pack.originalPrice);}
  else assert.ok([30,40,50].includes(pack.discount));
 }
 assert.deepEqual([...new Set(simulatorPacks.filter(p=>p.discount).map(p=>p.discount))].sort(),[30,40,50]);
});
