const {makeEnv}=require('./mock');const assert=require('assert');
const E=makeEnv({clock:Date.UTC(2026,11,1,15,0,0)});E.ctx.instalar();
function login(e,n){E.call('reqCode',{email:e});const c=E.mails[E.mails.length-1].body.match(/\d{6}/)[0];return E.call('verifyCode',{email:e,code:c,nombre:n}).data.token}
const A=login('dueno@gmail.com');const s=E.call('sync',{},A).data;
const n=s.productos.filter(p=>/MARETTI|CASABI|CHIPS AHOY|MAC & CHEESE|SKITTLES|PALOMITAS|RICE KRISPIES|CHOC CHIP/.test(p.nombre));
assert.equal(n.length,10,n.map(p=>p.nombre).join());n.forEach(p=>assert(p.negocios.includes('Food Shop')&&p.negocios.includes('Food Shop General')));
E.call('sync',{},A);const s2=E.call('sync',{},A).data;assert.equal(s2.productos.filter(p=>/MARETTI/.test(p.nombre)).length,2,'sin duplicados');
console.log('t18 ok',s.productos.filter(p=>p.negocios.includes('Food Shop')).length);
