const {makeEnv}=require('./mock');const assert=require('assert');
const E=makeEnv({clock:Date.UTC(2026,11,9,15,0,0)});E.ctx.instalar();
function login(e,n){E.call('reqCode',{email:e});const c=E.mails[E.mails.length-1].body.match(/\d{6}/)[0];return E.call('verifyCode',{email:e,code:c,nombre:n}).data.token}
const A=login('dueno@gmail.com');
const f=s=>s.productos.filter(p=>p.nombre==='Cerveza Michelob'&&p.negocios.includes('La Barra Atala'));
const s=E.call('sync',{},A).data;assert.equal(f(s).length,1);
['La Barra Atalaya','La Barra Miraflores'].forEach(n=>assert(f(s)[0].negocios.includes(n)));
assert.equal(f(E.call('sync',{},A).data).length,1,'sin duplicados');
console.log('t22 ok');
