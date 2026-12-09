const {makeEnv}=require('./mock');const assert=require('assert');
const E=makeEnv({clock:Date.UTC(2026,11,9,15,0,0)});E.ctx.instalar();
function login(e,n){E.call('reqCode',{email:e});const c=E.mails[E.mails.length-1].body.match(/\d{6}/)[0];return E.call('verifyCode',{email:e,code:c,nombre:n}).data.token}
const A=login('dueno@gmail.com');
const q=s=>['HERSHEY COOKIE - COOKIES N CREME','BAILEYS ORIGINAL','BUZZBALLZ CHOC TEASE 200 ML'].map(n=>s.productos.filter(p=>p.nombre===n&&p.negocios.includes('Food Shop')).length);
assert.deepEqual(q(E.call('sync',{},A).data),[1,1,1]);assert.deepEqual(q(E.call('sync',{},A).data),[1,1,1],'sin duplicados');
console.log('t23 ok');
