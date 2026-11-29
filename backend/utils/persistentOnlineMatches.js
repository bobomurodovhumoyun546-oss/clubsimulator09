import {randomUUID} from 'node:crypto';
import {createOnlineMatches} from './onlineMatches.js';

// Vercel requests can land on different processes. Persist the complete simulation
// and use a revision check so simultaneous player inputs cannot overwrite it.
export function createPersistentOnlineMatches(db,{players,now=Date.now}={}){
 const deferredDb={prepare(sql){
  if(sql.startsWith('UPDATE friend_matches SET'))return {run:()=>({changes:1})};
  return db.prepare(sql);
 }};
 const engine=()=>createOnlineMatches(deferredDb,{players,now,autoTick:false});
 async function busy(user){
  return Boolean(await db.prepare('SELECT user_id FROM friend_match_slots WHERE user_id=? AND updated>?').get(user,now()-120000));
 }
 async function create(host,guest){
  const id=randomUUID(),stamp=now(),users=[host,guest].sort();let room;
  try{
   for(const user of users){
    const reserved=await db.prepare('INSERT INTO friend_match_slots(user_id,match_id,updated) VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET match_id=excluded.match_id,updated=excluded.updated WHERE friend_match_slots.updated<?').run(user,id,stamp,stamp-120000);
    if(!reserved.changes)throw Object.assign(new Error('busy'),{code:'busy',status:409});
   }
   const local=engine();room=await local.create(host,guest,id);room.lastTick=stamp;
   await db.prepare('INSERT INTO friend_match_rooms(id,room,revision,updated) VALUES(?,?,0,?)').run(id,JSON.stringify(room),stamp);
   return room;
  }catch(error){
   await db.prepare('DELETE FROM friend_match_slots WHERE match_id=?').run(id);
   if(room)await db.prepare('DELETE FROM friend_matches WHERE id=?').run(id);
   throw error;
  }
 }
 async function operate(id,user,operation,packet){
  for(let attempt=0;attempt<12;attempt++){
   const row=await db.prepare('SELECT room,revision,updated FROM friend_match_rooms WHERE id=?').get(id);
   if(!row||now()-row.updated>120000)throw Object.assign(new Error('matchUnavailable'),{code:'matchUnavailable',status:404});
   const room=JSON.parse(row.room),local=engine();local.rooms.set(id,room);
   if(!room.users.includes(user))throw Object.assign(new Error('notFound'),{code:'notFound',status:404});
   if(operation==='join')local.join(id,user);
   if(operation==='control')local.control(id,user,packet);
   if(operation==='leave')local.leave(id,user);
   const stamp=now(),elapsed=Math.max(0,Math.min(.5,(stamp-(room.lastTick||stamp))/1000));room.lastTick=stamp;
   if(operation!=='leave')local.tick(elapsed);
   const saved=await db.prepare('UPDATE friend_match_rooms SET room=?,revision=revision+1,updated=? WHERE id=? AND revision=?').run(JSON.stringify(room),stamp,id,row.revision);
   if(!saved.changes)continue;
   if(room.state.finished)await db.prepare('DELETE FROM friend_match_slots WHERE match_id=?').run(id);
   else await db.prepare('UPDATE friend_match_slots SET updated=? WHERE match_id=?').run(stamp,id);
   const status=room.state.finished?'finished':room.started?'playing':'waiting';
   await db.prepare("UPDATE friend_matches SET status=?,score=?,reason=? WHERE id=? AND status<>'finished' AND (status<>'playing' OR ?<>'waiting')").run(status,JSON.stringify(room.state.score),room.reason,id,status);
   return local.snapshot(room,user);
  }
  throw Object.assign(new Error('busy'),{code:'busy',status:409});
 }
 async function exists(id){const row=await db.prepare('SELECT room,updated FROM friend_match_rooms WHERE id=?').get(id);return Boolean(row&&now()-row.updated<=120000&&!JSON.parse(row.room).state.finished);}
 return {create,busy,exists,savedClub:user=>engine().savedClub(user),join:(id,user)=>operate(id,user,'join'),control:(id,user,packet)=>operate(id,user,'control',packet),snapshotById:(id,user)=>operate(id,user,'snapshot'),leave:(id,user)=>operate(id,user,'leave'),close(){}};
}
