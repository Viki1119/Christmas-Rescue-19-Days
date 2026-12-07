const HOUSE_NAMES=['The Lantern House','The Gingerbread Home','The Pinecone Cottage','The Snowflake House','The Holly Cottage','The Red Sled House','The Bell Tower Home','The Bluebird Cottage','The Candlelight House','The Toymaker’s Home','The Starry Cottage','The Reindeer Lodge','The Cocoa House','The Wishing Well Home','The Northlight Cottage'];
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'}});
const fail=(message,status=400)=>json({error:message},status);
function randomCode(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const bytes=new Uint8Array(8);crypto.getRandomValues(bytes);let s='';for(const b of bytes)s+=chars[b%chars.length];return `WINTER-${s.slice(0,4)}-${s.slice(4)}`}
async function readBody(request){try{return await request.json()}catch{return {}}}
async function getHouseByCode(env,code){if(!code)return null;return await env.DB.prepare('SELECT * FROM houses WHERE code = ?').bind(code.toUpperCase()).first()}
async function requireAdmin(request,env){const key=request.headers.get('X-Admin-Key')||'';return !!env.ADMIN_KEY&&key===env.ADMIN_KEY}
async function adminHouses(env){const r=await env.DB.prepare('SELECT id,name,code,owner_name,level FROM houses ORDER BY id').all();return r.results||[]}
async function ensureHouses(env){const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM houses').first();if(Number(count?.n||0)===0){const stmts=HOUSE_NAMES.map((name,i)=>env.DB.prepare('INSERT INTO houses (id,name,code) VALUES (?,?,?)').bind(i+1,name,randomCode()));await env.DB.batch(stmts)}return adminHouses(env)}
export default {
 async fetch(request,env){
  const url=new URL(request.url);const path=url.pathname;const method=request.method;
  if(path.startsWith('/api/')){
   if(!env.DB)return fail('The shared village database is not connected yet. Please ask the teacher to finish the setup.',503);
   if(method==='GET'&&path==='/api/state'){const r=await env.DB.prepare('SELECT id,name,CASE WHEN owner_name IS NULL THEN 0 ELSE 1 END AS occupied,owner_name,level FROM houses ORDER BY id').all();return json({houses:r.results||[]})}
   if(method==='POST'&&path==='/api/admin/initialize'){if(!await requireAdmin(request,env))return fail('Incorrect administrator key.',401);const houses=await ensureHouses(env);return json({houses})}
   if(method==='GET'&&path==='/api/admin/houses'){if(!await requireAdmin(request,env))return fail('Incorrect administrator key.',401);const houses=await ensureHouses(env);return json({houses})}
   if(method==='POST'&&path==='/api/enter'){
    const body=await readBody(request);const id=Number(body.house_id);const code=String(body.code||'').trim().toUpperCase();const name=String(body.name||'').trim().slice(0,32);const level=String(body.level||'A1').toUpperCase();
    if(!Number.isInteger(id)||id<1||id>15)return fail('Choose a valid house.');if(!name)return fail('Enter your name.');if(!['A1','A2','B1','B2','C1','C2'].includes(level))return fail('Choose a valid English level.');
    const house=await getHouseByCode(env,code);if(!house)return fail('This code is not valid. Check the code with your teacher.');if(house.id!==id)return fail('This code belongs to a different house. Please choose the correct cottage.');
    if(!house.owner_name){await env.DB.prepare('UPDATE houses SET owner_name=?,level=?,claimed_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=? AND owner_name IS NULL').bind(name,level,id).run()}
    const saved=await env.DB.prepare('SELECT * FROM houses WHERE id=?').bind(id).first();return json({house:publicHouse(saved),progress:publicProgress(saved)})
   }
   if(method==='GET'&&path==='/api/me'){const code=request.headers.get('X-House-Code');const h=await getHouseByCode(env,code);if(!h||!h.owner_name)return fail('House session not found. Enter your private house code again.',401);return json({house:publicHouse(h),progress:publicProgress(h)})}
   const houseMatch=path.match(/^\/api\/house\/(\d+)$/);
   if(houseMatch&&(method==='GET'||method==='PUT')){const id=Number(houseMatch[1]);const h=await getHouseByCode(env,request.headers.get('X-House-Code'));if(!h||h.id!==id||!h.owner_name)return fail('This house code does not open this home.',403);if(method==='GET')return json({house:publicHouse(h)});const body=await readBody(request);const furniture=Array.isArray(body.furniture)?body.furniture.slice(0,40):[];const clean=furniture.map(x=>({emoji:String(x.emoji||'🎁').slice(0,8),x:Math.max(0,Math.min(100,Number(x.x)||50)),y:Math.max(0,Math.min(100,Number(x.y)||50))}));await env.DB.prepare('UPDATE houses SET furniture_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(JSON.stringify(clean),id).run();const saved=await env.DB.prepare('SELECT * FROM houses WHERE id=?').bind(id).first();return json({house:publicHouse(saved)})}
   if(method==='PUT'&&path==='/api/progress'){const h=await getHouseByCode(env,request.headers.get('X-House-Code'));if(!h||!h.owner_name)return fail('House session not found.',401);const body=await readBody(request);const completed=[...new Set((Array.isArray(body.completed)?body.completed:[]).map(Number).filter(n=>n>=1&&n<=19))].slice(0,19);const inventory=(Array.isArray(body.inventory)?body.inventory:[]).map(x=>String(x).slice(0,12)).slice(0,19);await env.DB.prepare('UPDATE houses SET completed_json=?,inventory_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').bind(JSON.stringify(completed),JSON.stringify(inventory),h.id).run();return json({ok:true})}
   return fail('API endpoint not found.',404)
  }
  return env.ASSETS.fetch(request);
 }
};
function publicHouse(h){return {id:h.id,name:h.name,owner_name:h.owner_name,level:h.level,code:h.code,furniture_json:h.furniture_json||'[]'}}
function publicProgress(h){let completed=[],inventory=[];try{completed=JSON.parse(h.completed_json||'[]')}catch{}try{inventory=JSON.parse(h.inventory_json||'[]')}catch{}return {completed,inventory}}
