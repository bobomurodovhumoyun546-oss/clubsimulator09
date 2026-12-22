import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWalkoutSound} from '../src/features/walkoutSound.js';

test('walkout music starts once, mutes and stops on close',()=>{
 const realSet=globalThis.setInterval,realClear=globalThis.clearInterval;
 let intervals=0,cleared=0,started=0,closed=0,volume=[];
 globalThis.setInterval=()=>{intervals++;return 42;};
 globalThis.clearInterval=id=>{assert.equal(id,42);cleared++;};
 class AudioMock{
  constructor(){this.state='running';this.currentTime=0;this.destination={};}
  createGain(){return {gain:{setValueAtTime:value=>volume.push(value),exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}
  createOscillator(){return {frequency:{setValueAtTime(){}},connect(){},disconnect(){},start(){started++;},stop(){}};}
  close(){closed++;this.state='closed';}
 }
 try{
  const sound=createWalkoutSound(AudioMock);sound.unlock();sound.unlock();
  assert.equal(intervals,1);assert.ok(started>0);
  sound.setMuted(true);assert.equal(volume.at(-1),.0001);
  const before=started;sound.play(3);assert.equal(started,before);
  sound.setMuted(false);assert.equal(volume.at(-1),.12);
  sound.play(3);assert.ok(started>before);
  sound.close();assert.equal(cleared,1);assert.equal(closed,1);
 }finally{globalThis.setInterval=realSet;globalThis.clearInterval=realClear;}
});
