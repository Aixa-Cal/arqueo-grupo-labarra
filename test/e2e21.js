// Pantalla: Griselda cuenta el Almacén General Nakamoto y agrega un producto nuevo
const {chromium}=require('playwright');const {makeEnv}=require('./mock');const fs=require('fs');const assert=require('assert');
const html=fs.readFileSync('../dist/Index.html','utf8');
const env=makeEnv({clock:Date.UTC(2026,11,8,15,0,0)});env.ctx.instalar();const errors=[];
const tok=(e,n)=>{env.call('reqCode',{email:e});const c=env.mails[env.mails.length-1].body.match(/\d{6}/)[0];return env.call('verifyCode',{email:e,code:c,nombre:n}).data.token};
(async()=>{
  const A=tok('dueno@gmail.com');tok('gris@g.com','Griselda Lara');
  env.call('setUser',{email:'gris@g.com',rol:'supervisor',estado:'aprobado',negocios:['Almacén','Food Shop General']},A);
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
  await p.click('[data-act=neg]:has-text("Almacén General Nakamoto")');await p.waitForSelector('[data-act=turno]');await p.click('[data-act=turno]');await p.click('#startBtn');await p.waitForSelector('#saveBtn');
  const n1=await p.$$eval('.pcard',e=>e.length);console.log('productos',n1);
  await p.click('[data-act=np-open]');await p.fill('#np-nom','Malta Morena 12 oz');await p.selectOption('#np-uni','caja');await p.screenshot({path:'shots/np-form.png'});
  await p.click('[data-act=np-save]');await p.waitForSelector('.pcard:has-text("Malta Morena 12 oz")');
  assert.equal(await p.$$eval('.pcard',e=>e.length),n1+1);
  const card=p.locator('.pcard:has-text("Malta Morena 12 oz")');await card.locator('input[data-f=fin]').fill('6');
  await p.screenshot({path:'shots/np-card.png'});
  assert(env.mails.some(m=>/Producto nuevo para revisar: Malta Morena/.test(m.subject||'')),'correo');
  console.log('ERRS',errors.length?errors:'NONE');await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
