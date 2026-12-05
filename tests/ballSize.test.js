import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeBallSize,readBallSize,saveBallSize,BALL_SIZE_KEY} from '../src/match/three/ballSize.js';
test('ball size is bounded and survives storage failures',()=>{
 const values=new Map();const storage={getItem:key=>values.get(key),setItem:(key,value)=>values.set(key,value)};
 assert.equal(readBallSize(storage),1);saveBallSize(storage,1.7);assert.equal(values.get(BALL_SIZE_KEY),'1.7');assert.equal(readBallSize(storage),1.7);
 assert.equal(normalizeBallSize(100),2.5);assert.equal(normalizeBallSize(.1),.6);assert.equal(normalizeBallSize('invalid'),1);
 assert.equal(readBallSize({getItem(){throw Error('blocked')}}),1);
});
