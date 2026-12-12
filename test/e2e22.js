// Pantalla: Griselda cuenta el Almacén General Nakamoto y agrega un producto nuevo
const {chromium}=require('playwright');const {makeEnv}=require('./mock');const fs=require('fs');const assert=require('assert');
const html=fs.readFileSync('../dist/Index.html','utf8');
const env=makeEnv({clock:Date.UTC(2026,11,12,15,0,0)});env.ctx.instalar();const errors=[];
const tok=(e,n)=>{env.call('reqCode',{email:e});const c=env.mails[env.mails.length-1].body.match(/\d{6}/)[0];return env.call('verifyCode',{email:e,code:c,nombre:n}).data.token};
(async()=>{
  const A=tok('dueno@gmail.com');tok('gris@g.com','Sol Angel');
  env.call('setUser',{email:'gris@g.com',rol:'colaborador',estado:'aprobado',negocios:['Food Shop'],turnos:[]},A);
  env.call('sync',{},A);   // corre la migración
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();
  p.on('pageerror',e=>errors.push('PAGEERROR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/ERR_TUNNEL/.test(m.text()))errors.push('CONSOLE '+m.text())});
  await p.exposeFunction('__api',s=>env.ctx.api(s));
  await p.addInitScript(()=>{const mk=()=>{let ok=()=>{},bad=()=>{};const o={withSuccessHandler(f){ok=f;return o},withFailureHandler(f){bad=f;return o},api(s){window.__api(s).then(ok,bad)}};return o};
    window.google={script:{run:{withSuccessHandler(f){return mk().withSuccessHandler(f)},withFailureHandler(f){return mk().withFailureHandler(f)},api(s){return mk().api(s)}}}};});
  await p.route('http://app.local/',r=>r.fulfill({status:200,contentType:'text/html; charset=utf-8',body:html}));await p.goto('http://app.local/');
  await p.waitForSelector('[data-act=lg-gmail]');await p.click('[data-act=lg-gmail]');await p.fill('#lg-email','gris@g.com');await p.click('[data-act=lg-send]');await p.waitForSelector('#lg-code');
  await p.fill('#lg-code',env.mails[env.mails.length-1].body.match(/\d{6}/)[0]);await p.click('[data-act=lg-verify]');
  await p.waitForSelector('[data-act=go][data-v=contar]');await p.click('[data-act=go][data-v=contar]');
  await p.waitForTimeout(1500);await p.screenshot({path:'shots/dbg.png'});await p.waitForSelector('[data-act=compl]');
  const n=await p.$$eval('[data-act=compl]',e=>e.length);console.log('dias sin completar',n);assert(n>=20,'11 días x 2 turnos');
  await p.screenshot({path:'shots/atrasados.png'});
  await p.click('[data-act=compl][data-f="2026-12-10"][data-t^="Turno 1"]');
  await p.waitForSelector('#saveBtn');
  const bar=await p.textContent('.bar');assert(/Jueves 10 de diciembre/.test(bar),'fecha visible: '+bar.slice(0,120));
  await p.screenshot({path:'shots/atrasado-contar.png'});
  console.log('ERRS',errors.length?errors:'NONE');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
