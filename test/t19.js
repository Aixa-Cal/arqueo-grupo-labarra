const {makeEnv}=require('./mock');const assert=require('assert');
const E=makeEnv({clock:Date.UTC(2026,11,2,15,0,0)});E.ctx.instalar();
function login(e,n){E.call('reqCode',{email:e});const c=E.mails[E.mails.length-1].body.match(/\d{6}/)[0];return E.call('verifyCode',{email:e,code:c,nombre:n}).data.token}
const A=login('dueno@gmail.com');const s=E.call('sync',{},A).data;
const GEN=['La Barra Atala General','La Barra Atalaya General','La Barra Miraflores General','La Barra Atala Cuarto Frío'];
const b=s.productos.filter(p=>p.cat==='Cervezas'&&p.negocios.includes(GEN[0]));
assert.equal(b.length,9,b.map(p=>p.nombre).join());b.forEach(p=>GEN.forEach(g=>assert(p.negocios.includes(g),p.nombre+' '+g)));
const s2=E.call('sync',{},A).data;assert.equal(s2.productos.filter(p=>p.cat==='Cervezas'&&p.negocios.includes(GEN[0])).length,9,'sin duplicados');
console.log('t19 ok');
