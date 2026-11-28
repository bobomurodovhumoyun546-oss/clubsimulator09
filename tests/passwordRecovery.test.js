import {test} from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import {createAccountRouter} from '../backend/routes/accounts.js';
import {openAccountStore} from '../backend/utils/accountStore.js';

test('password recovery uses a one-time link and revokes existing sessions',async()=>{
 const originalFetch=globalThis.fetch, oldEnv={...process.env};
 process.env.RESEND_API_KEY='test';process.env.RESET_EMAIL_FROM='ClubSim <test@example.com>';process.env.PUBLIC_APP_URL='https://clubsim.example';
 let token;
 globalThis.fetch=async(url,options)=>{
  if(String(url)==='https://api.resend.com/emails'){const data=JSON.parse(options.body);token=new URL(data.text.match(/https:\/\/\S+/)[0]).hash.slice(1);return new Response('{}',{status:200});}
  return originalFetch(url,options);
 };
 const db=openAccountStore(':memory:'),app=express();app.use(express.json());app.use('/api/auth',createAccountRouter(db));
 const server=await new Promise(resolve=>{const s=app.listen(0,'127.0.0.1',()=>resolve(s));});
 const base=`http://127.0.0.1:${server.address().port}/api/auth`;
 const request=(path,body,cookie)=>fetch(base+path,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(cookie?{Cookie:cookie}:{})},body:body?JSON.stringify(body):undefined});
 try{
  const signup=await request('/signup',{name:'Reset Test',email:'reset@example.com',password:'oldpassword'});const cookie=signup.headers.get('set-cookie').split(';')[0];
  assert.equal((await request('/forgot-password',{email:'reset@example.com'})).status,200);assert.ok(token);
  assert.equal((await request('/reset-password',{token,password:'newpassword'})).status,200);
  assert.equal((await (await request('/me',null,cookie)).json()).user,null);
  assert.equal((await request('/reset-password',{token,password:'otherpassword'})).status,400);
  assert.equal((await request('/login',{email:'reset@example.com',password:'oldpassword'})).status,401);
  assert.equal((await request('/login',{email:'reset@example.com',password:'newpassword'})).status,200);
 }finally{await new Promise(resolve=>server.close(resolve));db.close();globalThis.fetch=originalFetch;for(const key of ['RESEND_API_KEY','RESET_EMAIL_FROM','PUBLIC_APP_URL']){if(oldEnv[key]===undefined)delete process.env[key];else process.env[key]=oldEnv[key];}}
});
