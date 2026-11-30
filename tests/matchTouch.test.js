import test from 'node:test';
import assert from 'node:assert/strict';
import {swipeAction} from '../src/match/touchInput.js';
test('mobile swipes choose one action and preserve normal taps',()=>{
 assert.equal(swipeAction('pass',0,0),'pass');
 assert.equal(swipeAction('pass',0,-35),'long');
 assert.equal(swipeAction('pass',0,35),'through');
 assert.equal(swipeAction('through',0,35),'pass');
 assert.equal(swipeAction('through',0,-35,true),'through');
 assert.equal(swipeAction('sprint',0,-35),'rainbow');
 assert.equal(swipeAction('sprint',0,35),'fakeShot');
 assert.equal(swipeAction('sprint',35,0),'laneChange');
 assert.equal(swipeAction('sprint',-35,0),'elastico');
});
