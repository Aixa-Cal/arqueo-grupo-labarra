// Griselda completa un conteo general ya guardado; Aixa recibe correo al terminar y al actualizar
const {makeEnv}=require('./mock');const assert=require('assert');
const E=makeEnv({clock:Date.UTC(2026,11,1,15,0,0)});E.ctx.instalar();
function login(e,n){E.call('reqCode',{email:e});const c=E.mails[E.mails.length-1].body.match(/\d{6}/)[0];return E.call('verifyCode',{email:e,code:c,nombre:n}).data.token}
const ok=(a,p,t)=>{const r=E.call(a,p,t);assert(r.ok,a+' '+JSON.stringify(r));return r.data};
const A=login('dueno@gmail.com');
ok('crearPersona',{nombre:'Griselda Lara',telefono:'8099747446',rol:'supervisor',negocios:['Almacén','Food Shop General'],turnos:[]},A);
const T=E.call('entrarPin',{nombre:'Griselda Lara',tel:'8099747446',pin:'1234',pin2:'1234'}).data.token;
const s=ok('sync',{},T);const ps=s.productos.filter(p=>p.negocios.includes('Food Shop General'));
const id='c_'+Math.random().toString(36).slice(2,12)+'abc';
const antes=E.mails.length;
ok('saveConteo',{id,fecha:'2026-12-01',negocio:'Food Shop General',turno:'Semanal',items:ps.slice(0,5).map(p=>({pid:p.id,ini:0,ent:0,fin:3}))},T);
let m=E.mails.slice(antes).filter(x=>/aixa@alconia\.com/.test(x.to));
assert.equal(m.length,1,'correo al terminar');assert(/LO QUE SE CONTÓ/.test(m[0].body)&&/: 3/.test(m[0].body));
// completar: producto nuevo + corregir uno
const a2=E.mails.length;
const r=ok('completarGeneral',{id,items:[{pid:ps[5].id,fin:9},{pid:ps[0].id,fin:4},{pid:ps[1].id,fin:3}]},T);
assert.equal(r.cambios,2);assert.equal(r.items,6);
m=E.mails.slice(a2).filter(x=>/aixa@alconia\.com/.test(x.to));
assert.equal(m.length,1,'correo al actualizar');assert(/LO QUE CAMBIÓ/.test(m[0].body)&&/nuevo/.test(m[0].body)&&/3 → 4/.test(m[0].body),m[0].body);
const d=ok('getConteo',{id},T);assert.equal(d.items.length,6);
// no cambios -> error; otro negocio -> error
assert(!E.call('completarGeneral',{id,items:[{pid:ps[0].id,fin:4}]},T).ok);
const bad=E.call('completarGeneral',{id,items:[{pid:s.productos.find(p=>!p.negocios.includes('Food Shop General')).id,fin:1}]},T);assert(!bad.ok);
// un colaborador no puede
ok('crearPersona',{nombre:'Sol Colab',telefono:'8091110000',rol:'colaborador',negocios:['Food Shop'],turnos:[]},A);
const C=E.call('entrarPin',{nombre:'Sol Colab',tel:'8091110000',pin:'1234',pin2:'1234'}).data.token;
assert(!E.call('completarGeneral',{id,items:[{pid:ps[0].id,fin:1}]},C).ok);
console.log('t17 ok');
