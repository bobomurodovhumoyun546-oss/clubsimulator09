import test from 'node:test';
import assert from 'node:assert/strict';
import {createOnlineActionQueue} from '../src/match/onlineInputQueue.js';
test('online commands keep their order and the shot power and direction at the time of input',()=>{
 const q=createOnlineActionQueue();q.add({x:1,y:0,power:.7,aim:-1},['shot','pass']);q.add({x:0,y:1,power:.2},['through']);
 assert.deepEqual(q.take({x:-1},1),{x:1,y:0,power:.7,aim:-1,seq:1,actions:['shot']});
 assert.deepEqual(q.take({x:-1},2),{x:1,y:0,power:.7,aim:-1,seq:2,actions:['pass']});
 assert.deepEqual(q.take({x:-1},3),{x:0,y:1,power:.2,seq:3,actions:['through']});
 assert.deepEqual(q.take({x:-1},4),{x:-1,seq:4,actions:[]});
});
