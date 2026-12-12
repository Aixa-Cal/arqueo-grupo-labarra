// Plazo extra y días atrasados del Food Shop / Zona Presidente; Bolsa de Papel de Delivery
const {makeEnv}=require('./mock');const assert=require('assert');
const E=makeEnv({clock:Date.UTC(2026,11,12,15,0,0)});E.ctx.instalar();   // sábado 12 dic 2026
function login(e,n){E.call('reqCode',{email:e});const c=E.mails[E.mails.length-1].body.match(/\d{6}/)[0];return E.call('verifyCode',{email:e,code:c,nombre:n}).data.token}
const ok=(a,p,t)=>{const r=E.call(a,p,t);assert(r.ok,a+' '+JSON.stringify(r));return r.data};
const A=login('dueno@gmail.com');
const s=ok('sync',{},A);
assert.equal(s.config.gracia['Food Shop'],60);assert.equal(s.config.gracia['Zona Presidente'],60);
const bolsa=s.productos.filter(p=>p.nombre==='Bolsa de Papel de Delivery');assert.equal(bolsa.length,1);
['La Barra Atala General','La Barra Atalaya General','La Barra Miraflores General'].forEach(n=>assert(bolsa[0].negocios.includes(n),n));
assert.equal(ok('sync',{},A).productos.filter(p=>p.nombre==='Bolsa de Papel de Delivery').length,1,'sin duplicados');
const X=login('sol@g.com','Sol');
ok('setUser',{email:'sol@g.com',rol:'colaborador',estado:'aprobado',negocios:['Food Shop','La Barra Atala'],turnos:[]},A);
const ps=ok('sync',{},X);
const pid=ps.productos.find(p=>(p.negocios||[]).includes('Food Shop')&&p.cat!=='Almacén').id;
const pidA=ps.productos.find(p=>(p.negocios||[]).includes('La Barra Atala')).id;
const cier={chk:[true,true,true,true,true,true],nov:'no',txt:'',fz:{ok:'si'},bano:{papel:'si',cli:'si'},cafe:{rell:'si',func:'si'}};
const save=(id,neg,t,f,pp)=>E.call('saveConteo',{id,fecha:f,negocio:neg,turno:t,items:[{pid:pp,ini:5,ent:0,fin:3,src:''}],sin:[],nota:'',cierre:cier},X);
let r=save('c_antiguo01','Food Shop','Turno 1 (7AM-3PM)','2026-12-03',pid);assert(r.ok,'Food Shop 3 dic: '+JSON.stringify(r));
r=save('c_antiguo02','Food Shop','Turno 1 (7AM-3PM)','2026-12-03',pid);assert(!r.ok,'duplicado');
r=save('c_antiguo03','Food Shop','Turno 2 (3PM-11PM)','2026-11-20',pid);assert(!r.ok,'antes de diciembre no');
r=save('c_antiguo04','La Barra Atala','Turno 1 (7AM-3PM)','2026-12-03',pidA);assert(!r.ok,'La Barra sigue limitada');
// el «había» de un día anterior sale del conteo previo a ese turno, no del último
ok('saveConteo',{id:'c_hoy00001',fecha:'2026-12-12',negocio:'Food Shop',turno:'Turno 1 (7AM-3PM)',items:[{pid,ini:3,ent:0,fin:1,src:''}],sin:[],nota:'',cierre:cier},X);
const b=ok('startCount',{negocio:'Food Shop',fecha:'2026-12-03',turno:'Turno 2 (3PM-11PM)'},X);
assert.equal(b.ultimos[pid][0],3,'el «había» viene del conteo del 3 dic T1 (quedó 3)');assert.equal(b.ultimos[pid][1],'2026-12-03');
const b2=ok('startCount',{negocio:'Food Shop'},X);assert.equal(b2.ultimos[pid][1],'2026-12-12','sin fecha: el último');
// el cliente recibe los conteos desde el 1 de diciembre
assert(ok('sync',{},X).conteos.some(c=>c.fecha==='2026-12-03'));
console.log('t24 ok');
