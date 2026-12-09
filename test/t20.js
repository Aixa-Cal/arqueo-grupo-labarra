// Avisos por WhatsApp: recordatorio antes del límite y alerta cuando no se cuenta
const {makeEnv}=require('./mock');const assert=require('assert');
const E=makeEnv({clock:Date.UTC(2026,11,8,18,35,0)});E.ctx.instalar();   // martes 8 dic 2026, 2:35 PM hora RD
function login(e,n){E.call('reqCode',{email:e});const c=E.mails[E.mails.length-1].body.match(/\d{6}/)[0];return E.call('verifyCode',{email:e,code:c,nombre:n}).data.token}
const ok=(a,p,t)=>{const r=E.call(a,p,t);assert(r.ok,a+' '+JSON.stringify(r));return r.data};
const A=login('dueno@gmail.com');
ok('crearPersona',{nombre:'Sol Angel',telefono:'8299321990',rol:'colaborador',negocios:['Food Shop'],turnos:['1']},A);
ok('crearPersona',{nombre:'Deyanira Guzman',telefono:'8296064491',rol:'colaborador',negocios:['Food Shop'],turnos:['2']},A);
ok('crearPersona',{nombre:'Anabelle Lider',telefono:'8495282323',rol:'lider',negocios:['Food Shop','Zona Presidente'],turnos:[]},A);
ok('crearPersona',{nombre:'Jisela Vizcaino',telefono:'8091234567',rol:'lider',negocios:['La Barra Atalaya'],turnos:['1']},A);
const parse=m=>JSON.parse(m.body.split('JSON:\n')[1]);
const sent=()=>E.mails.filter(m=>/ARQUEO-WA/.test(m.subject));
// 2:35 PM: faltan menos de 60 min para el límite de las 3:30 PM
let n=E.ctx.avisosWhatsApp();let q=parse(sent()[0]);
assert(q.every(x=>x.tipo==='recordatorio'));
assert(q.some(x=>x.nombre==='Sol'&&x.tienda==='Food Shop'&&x.hora==='3:30 PM'&&x.momento==='cierre del Turno 1'),'Sol');
assert(!q.some(x=>x.nombre==='Deyanira'),'Deyanira es turno 2');
assert(!q.some(x=>x.nombre==='Anabelle'),'la líder no recibe recordatorio del Food Shop');
assert(q.some(x=>x.nombre==='Jisela'&&x.tienda==='La Barra Atalaya'),'la líder de La Barra sí cuenta');
// no se repite
const antes=sent().length;E.ctx.avisosWhatsApp();assert.equal(sent().length,antes,'sin duplicados');
// 3:50 PM: ya pasó el límite y nadie contó -> alerta a quien cuenta y a Anabelle (Jisela sin alerta)
E.setClock(Date.UTC(2026,11,8,19,50,0));E.ctx.avisosWhatsApp();
const a=parse(sent()[sent().length-1]);
assert(a.every(x=>x.tipo==='alerta'),'solo alertas');
const fs=a.filter(x=>x.tienda==='Food Shop'&&/Turno 1/.test(x.turno));
assert(fs.some(x=>x.nombre==='Sol')&&fs.some(x=>x.nombre==='Anabelle'),'Sol y Anabelle');
assert(fs.every(x=>x.persona==='Sol'&&x.fecha==='2026-12-08'),'le toca a Sol');
assert(!a.some(x=>x.nombre==='Jisela'),'Jisela sin alertas');
// si ya contaron, no se avisa
console.log('t20 ok',q.length,a.length);
