import {test} from 'node:test';
import assert from 'node:assert/strict';
import {advanceFreeBall} from '../src/match/ballPhysics.js';
function ball(overrides={}){return {x:50,y:34,z:0,vx:10,vy:0,vz:0,...overrides};}
test('ground friction slows a rolling ball without artificial bouncing',()=>{const b=ball();for(let i=0;i<60;i++)advanceFreeBall(b,1/60);assert.ok(b.x>50&&b.vx<10);assert.equal(b.z,0);assert.equal(b.vz,0);});
test('gravity produces a bounce and settling',()=>{const b=ball({vx:0,z:2});let bounced=false;for(let i=0;i<600;i++){advanceFreeBall(b,1/60);if(b.z===0&&b.vz>0)bounced=true;}assert.ok(bounced);assert.equal(b.z,0);assert.equal(b.vz,0);});
test('substeps bounce fast shots off the goal post and crossbar',()=>{const p=ball({x:104.5,y:29.5,vx:40}),bar=ball({x:104.5,y:34,z:2.21,vx:40});assert.ok(advanceFreeBall(p,1/30).frameHits);assert.ok(p.vx<0);assert.ok(advanceFreeBall(bar,1/30).frameHits);assert.ok(bar.vx<0);});
test('free-ball physics is consistent across fixed frame partitions',()=>{const a=ball({z:1,vz:2,spin:3}),b={...a};for(let i=0;i<60;i++)advanceFreeBall(a,1/60);for(let i=0;i<30;i++)advanceFreeBall(b,1/30);for(const k of ['x','y','z','vx','vy','vz'])assert.ok(Math.abs(a[k]-b[k])<1e-8,k);});
