// Almacén General Nakamoto: conteo semanal con los productos del Food Shop General; Griselda agrega productos nuevos y Aixa recibe aviso
const {makeEnv}=require('./mock');const assert=require('assert');
const E=makeEnv({clock:Date.UTC(2026,11,8,15,0,0)});E.ctx.instalar();   // martes 8 dic
function login(e,n){E.call('reqCode',{email:e});const c=E.mails[E.mails.length-1].body.match(/\d{6}/)[0];return E.call('verifyCode',{email:e,code:c,nombre:n}).data.token}
const ok=(a,p,t)=>{const r=E.call(a,p,t);assert(r.ok,a+' '+JSON.stringify(r));return r.data};
const A=login('dueno@gmail.com');
// Griselda ya existía (antes de la versión nueva): Almacén + Food Shop General
ok('crearPersona',{nombre:'Griselda Lara',telefono:'8099747446',rol:'supervisor',negocios:['Almacén','Food Shop General'],turnos:[]},A);
const N='Almacén General Nakamoto';
const s=ok('sync',{},A);
assert(s.config.negocios.includes(N),'negocio nuevo');assert.deepEqual(s.config.turnos[N],['Semanal']);assert.deepEqual(s.config.calendario[N],[2]);
const fsg=s.productos.filter(p=>p.negocios.includes('Food Shop General')).length,alm=s.productos.filter(p=>p.negocios.includes(N)).length;
assert(fsg>50&&alm===fsg,'mismos productos '+fsg+' '+alm);
assert(s.productos.some(p=>p.negocios.includes(N)&&/PRESIDENTE/.test(p.nombre)),'incluye cervezas');
const T=E.call('entrarPin',{nombre:'Griselda Lara',tel:'8099747446',pin:'1234',pin2:'1234'}).data.token;
const sg=ok('sync',{},T);assert(sg.me.negocios.includes(N),'Griselda lo ve');
const ps=sg.productos.filter(p=>p.negocios.includes(N));
// producto nuevo durante el conteo
const m0=E.mails.length;
const np=ok('nuevoProductoConteo',{negocio:N,nombre:'  Malta   Morena 12 oz ',unidad:'caja'},T).producto;
assert.equal(np.nombre,'Malta Morena 12 oz');assert.deepEqual(np.negocios,[N]);assert.equal(np.unidad,'caja');assert(/^nv-1$/.test(np.id));
const mm=E.mails.slice(m0).filter(x=>/aixa@alconia\.com/.test(x.to));assert.equal(mm.length,1,'correo a Aixa');assert(/Malta Morena/.test(mm[0].subject));
// repetido: no se duplica
const rep=ok('nuevoProductoConteo',{negocio:N,nombre:'MALTA MORENA 12 OZ'},T);assert(rep.existia&&rep.producto.id===np.id);
// no se puede en un conteo por turno, ni un colaborador
assert(!E.call('nuevoProductoConteo',{negocio:'Food Shop',nombre:'X producto'},A).ok);
ok('crearPersona',{nombre:'Sol Colab',telefono:'8091110000',rol:'colaborador',negocios:['Food Shop'],turnos:[]},A);
const C=E.call('entrarPin',{nombre:'Sol Colab',tel:'8091110000',pin:'1234',pin2:'1234'}).data.token;
assert(!E.call('nuevoProductoConteo',{negocio:N,nombre:'Otro producto'},C).ok);
// el conteo guarda el producto nuevo; el primero es el inicial
const id1='c_'+Math.random().toString(36).slice(2,12)+'abc';
ok('saveConteo',{id:id1,fecha:'2026-12-08',negocio:N,turno:'Semanal',items:ps.slice(0,4).map(p=>({pid:p.id,ini:0,ent:0,fin:10})).concat([{pid:np.id,ini:0,ent:0,fin:5}])},T);
let c1=ok('getConteo',{id:id1},T);assert.equal(c1.items.length,5);assert.equal(c1.estado,'inicial');
// completar el inicial con las cervezas que faltaban
const cerv=ps.find(p=>/PRESIDENTE/.test(p.nombre));
assert.equal(ok('completarGeneral',{id:id1,items:[{pid:cerv.id,fin:48}]},T).items,6);
// la semana siguiente: consumo, y se puede completar aunque ya quedó «arqueado»
E.setClock&&E.setClock(Date.UTC(2026,11,15,15,0,0));
const id2='c_'+Math.random().toString(36).slice(2,12)+'xyz';
const st=ok('startCount',{negocio:N,turno:'Semanal',fecha:'2026-12-15'},T);
ok('saveConteo',{id:id2,fecha:'2026-12-15',negocio:N,turno:'Semanal',items:ps.slice(0,4).map(p=>({pid:p.id,ini:10,ent:0,fin:7,src:id1}))},T);
let c2=ok('getConteo',{id:id2},T);assert.equal(c2.estado,'arqueado');assert(c2.resumen.consumo,'consumo');
ok('completarGeneral',{id:id2,items:[{pid:ps[0].id,fin:6}]},T);
c2=ok('getConteo',{id:id2},T);assert.equal(c2.items.find(i=>i.pid===ps[0].id).fin,6);
console.log('t21 ok');
