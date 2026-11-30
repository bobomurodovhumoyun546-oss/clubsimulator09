import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createClient} from '@libsql/client';
import {openRemoteAccountStore} from '../backend/utils/remoteAccountStore.js';
import {createVercelApp} from '../backend/vercelApp.js';
import {createPersistentOnlineMatches} from '../backend/utils/persistentOnlineMatches.js';
import {normalizePlayers} from '../src/games/core/players.js';
import {simulatorCards} from '../src/features/simulatorCards.js';
import {initialClub} from '../src/features/clubSimulator.js';

const cards=simulatorCards(normalizePlayers(JSON.parse(readFileSync(new URL('../public/game-data/players.json',import.meta.url),'utf8'))));
async function serve(db,now){
 const app=createVercelApp({openStore:async()=>db,onlineOptions:{players:cards,now}});
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));}),base=`http://127.0.0.1:${server.address().port}/api/auth`;
 return {async request(path,body,cookie){const r=await fetch(base+path,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});return {status:r.status,data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};},async close(){await new Promise(resolve=>server.close(resolve));}};
}
test('serverless instances share friendship, invitation and live match state with concurrent inputs',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'clubsim-online-')),url=pathToFileURL(join(dir,'db.sqlite')).href,stores=[],servers=[];let clock=100000;
 try{
  for(let i=0;i<2;i++){const db=await openRemoteAccountStore({client:createClient({url})});stores.push(db);servers.push(await serve(db,()=>clock));}
  const [a,b]=servers,one=await a.request('/signup',{name:'First coach',email:'first@example.com',password:'password123'}),two=await b.request('/signup',{name:'Second coach',email:'second@example.com',password:'password123'}),stranger=await a.request('/signup',{name:'Other coach',email:'other@example.com',password:'password123'});
  assert.equal(one.status,200);assert.equal(two.status,200);const u=one.data.user,v=two.data.user;
  for(const [server,cookie,name] of [[a,one.cookie,'Home'],[b,two.cookie,'Away']])assert.equal((await server.request('/club-save',{club:{...initialClub(cards),name}},cookie)).status,200);
  const engineA=createPersistentOnlineMatches(stores[0],{players:cards,now:()=>clock}),engineB=createPersistentOnlineMatches(stores[1],{players:cards,now:()=>clock});
  const race=await Promise.allSettled([engineA.create(u.id,v.id),engineB.create(u.id,v.id)]);
  assert.equal(race.filter(result=>result.status==='fulfilled').length,1);assert.equal(race.filter(result=>result.status==='rejected')[0].reason.code,'busy');
  const reserved=race.find(result=>result.status==='fulfilled').value;await engineA.leave(reserved.id,u.id);assert.equal(await engineB.busy(u.id),false);
  assert.equal((await a.request('/friends/request',{userId:v.id},one.cookie)).status,200);assert.equal((await b.request('/friends/respond',{userId:u.id,accept:true},two.cookie)).status,200);
  assert.equal((await b.request('/friends',null,one.cookie)).data.friends[0].id,v.id);
  const invitation=await a.request('/friends/invite',{userId:v.id},one.cookie);assert.equal(invitation.status,200);
  const accepted=await b.request('/friends/invite/respond',{inviteId:invitation.data.id,accept:true},two.cookie);assert.equal(accepted.status,200);const id=accepted.data.matchId;
  assert.equal((await a.request('/friends',null,one.cookie)).data.matches[0].id,id);assert.equal((await a.request('/friends/invite/respond',{inviteId:invitation.data.id,accept:true},two.cookie)).data.matchId,id);
  assert.equal((await a.request(`/friends/match/${id}/join`,{},stranger.cookie)).status,404);
  assert.equal((await a.request(`/friends/match/${id}/join`,{},one.cookie)).data.team,0);
  const joined=await b.request(`/friends/match/${id}/join`,{},two.cookie);assert.equal(joined.status,200);assert.equal(joined.data.team,1);assert.deepEqual(joined.data.ready,[true,true]);
  clock+=200;
  const inputs=await Promise.all([a.request(`/friends/match/${id}/input`,{seq:1,x:1,y:0},one.cookie),b.request(`/friends/match/${id}/input`,{seq:1,x:0,y:1},two.cookie)]);
  assert.deepEqual(inputs.map(x=>x.status),[200,200]);
  for(let i=0;i<6;i++){clock+=200;assert.equal((await (i%2?a:b).request(`/friends/match/${id}/input`,{seq:i+2,x:1,y:0},i%2?one.cookie:two.cookie)).status,200);}
  const snapshot=await a.request(`/friends/match/${id}`,null,one.cookie);assert.equal(snapshot.status,200);assert.equal(snapshot.data.state.players.length,22);assert.ok(Number.isInteger(snapshot.data.state.owner));assert.equal(snapshot.data.state.paused,false);assert.ok(snapshot.data.state.time>0);
  const row=await stores[0].prepare('SELECT room FROM friend_match_rooms WHERE id=?').get(id),room=JSON.parse(row.room);assert.ok(room.sequences.every(seq=>seq>1));assert.equal(room.state.networkInputs[0].x,1);assert.equal(room.state.networkInputs[1].x,1);
  assert.equal((await b.request(`/friends/match/${id}/input`,{seq:1,x:-1},one.cookie)).status,200);const again=JSON.parse((await stores[0].prepare('SELECT room FROM friend_match_rooms WHERE id=?').get(id)).room);assert.equal(again.state.networkInputs[0].x,1);
  clock+=9000;const waiting=await b.request(`/friends/match/${id}/input`,{seq:100,x:0},two.cookie);assert.equal(waiting.data.state.paused,true);const resumed=await a.request(`/friends/match/${id}/join`,{},one.cookie);assert.equal(resumed.data.state.paused,false);
  const left=await b.request(`/friends/match/${id}/leave`,{},two.cookie);assert.equal(left.data.state.finished,true);assert.equal((await stores[1].prepare('SELECT status FROM friend_matches WHERE id=?').get(id)).status,'finished');
 }finally{for(const s of servers)await s.close();for(const d of stores)d.close();await rm(dir,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
});
