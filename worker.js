
const HOUSE_NAMES = [
  'The Lantern House',
  'The Gingerbread Home',
  'The Pinecone Cottage',
  'The Snowflake House',
  'The Holly Cottage',
  'The Red Sled House',
  'The Bell Tower Home',
  'The Bluebird Cottage',
  'The Candlelight House',
  'The Toymaker’s Home',
  'The Starry Cottage',
  'The Reindeer Lodge',
  'The Cocoa House',
  'The Wishing Well Home',
  'The Northlight Cottage'
];

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });

const fail = (message, status = 400) =>
  json({ error: message }, status);

function randomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);

  let s = '';
  for (const b of bytes) s += chars[b % chars.length];

  return `WINTER-${s.slice(0, 4)}-${s.slice(4)}`;
}

async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

async function getHouseByCode(env, code) {
  if (!code) return null;

  return await env.DB
    .prepare('SELECT * FROM houses WHERE code = ?')
    .bind(code.toUpperCase())
    .first();
}

async function requireAdmin(request, env) {
  const key = request.headers.get('X-Admin-Key') || '';
  return !!env.ADMIN_KEY && key === env.ADMIN_KEY;
}

async function adminHouses(env) {
  const r = await env.DB
    .prepare('SELECT id,name,code,owner_name,level FROM houses ORDER BY id')
    .all();

  return r.results || [];
}

async function ensureHouses(env) {
  const count = await env.DB
    .prepare('SELECT COUNT(*) AS n FROM houses')
    .first();

  // Create houses ONLY if the table is completely empty.
  // Existing houses and their data are never replaced.
  if (Number(count?.n || 0) === 0) {
    const stmts = HOUSE_NAMES.map((name, i) =>
      env.DB
        .prepare('INSERT INTO houses (id,name,code) VALUES (?,?,?)')
        .bind(i + 1, name, randomCode())
    );

    await env.DB.batch(stmts);
  }

  return adminHouses(env);
}

function publicHouse(h) {
  return {
    id: h.id,
    name: h.name,
    owner_name: h.owner_name,
    level: h.level,
    code: h.code,
    claimed_at: h.claimed_at,
    furniture_json: h.furniture_json || '[]'
  };
}

function safeJson(value, fallback) {
  try { return JSON.parse(value || ''); } catch { return fallback; }
}

function inventoryRecord(h) {
  const raw = safeJson(h.inventory_json, []);
  if (Array.isArray(raw)) return { rewards: raw, answers: {}, homework: {}, treeItems: [], personalTreeItems: [], messages: [] };
  return {
    rewards: Array.isArray(raw?.rewards) ? raw.rewards : [],
    answers: raw?.answers && typeof raw.answers === 'object' && !Array.isArray(raw.answers) ? raw.answers : {},
    homework: raw?.homework && typeof raw.homework === 'object' && !Array.isArray(raw.homework) ? raw.homework : {},
    treeItems: Array.isArray(raw?.treeItems) ? raw.treeItems : [],
    personalTreeItems: Array.isArray(raw?.personalTreeItems) ? raw.personalTreeItems : [],
    messages: Array.isArray(raw?.messages) ? raw.messages : []
  };
}

function publicProgress(h) {
  const completed = safeJson(h.completed_json, []);
  const record = inventoryRecord(h);
  return {
    completed: Array.isArray(completed) ? completed : [],
    inventory: record.rewards,
    answers: record.answers,
    homework: record.homework,
    treeItems: record.treeItems,
    personalTreeItems: record.personalTreeItems,
    messages: record.messages
  };
}

function publicTreeItems(houses) {
  const result = [];
  for (const h of houses || []) {
    const record = inventoryRecord(h);
    for (const item of record.treeItems) {
      result.push({
        id: String(item.id || `${h.id}-${result.length}`),
        name: String(item.name || 'Village ornament').slice(0, 40),
        shape: ['star','bell','round','snowflake','gift'].includes(item.shape) ? item.shape : 'round',
        color: /^#[0-9a-f]{6}$/i.test(String(item.color || '')) ? item.color : '#e8bd68',
        x: Math.max(4, Math.min(96, Number(item.x) || 50)),
        y: Math.max(5, Math.min(94, Number(item.y) || 50)),
        houseId: h.id,
        resident: String(h.owner_name || '').slice(0, 32)
      });
    }
  }
  return result.slice(0, 300);
}

function publicMessages(houses) {
  const result = [];
  for (const h of houses || []) {
    const record = inventoryRecord(h);
    for (const message of record.messages) {
      if (!message || typeof message !== 'object') continue;
      result.push({
        id: String(message.id || `${h.id}-${result.length}`).slice(0, 48),
        fromHouse: h.id,
        fromName: String(h.owner_name || 'Village resident').slice(0, 32),
        toHouse: Math.max(1, Math.min(15, Number(message.toHouse) || 1)),
        kind: message.kind === 'challenge' ? 'challenge' : 'note',
        text: String(message.text || '').slice(0, 500),
        createdAt: String(message.createdAt || '').slice(0, 40)
      });
    }
  }
  return result.slice(-300);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    if (path.startsWith('/api/')) {
      if (!env.DB) {
        return fail(
          'The shared village database is not connected yet. Please ask the teacher to finish the setup.',
          503
        );
      }

      if (method === 'GET' && path === '/api/state') {
        const r = await env.DB
          .prepare('SELECT id,name,owner_name,level,inventory_json FROM houses ORDER BY id')
          .all();
        const rows = r.results || [];
        const houses = rows.map(h => ({
          id: h.id, name: h.name, occupied: h.owner_name ? 1 : 0,
          owner_name: h.owner_name, level: h.level
        }));
        return json({ houses, sharedTreeItems: publicTreeItems(rows), messages: publicMessages(rows) });
      }

      if (method === 'POST' && path === '/api/admin/initialize') {
        if (!await requireAdmin(request, env)) {
          return fail('Incorrect administrator key.', 401);
        }

        const houses = await ensureHouses(env);
        return json({ houses });
      }

      if (method === 'GET' && path === '/api/admin/houses') {
        if (!await requireAdmin(request, env)) {
          return fail('Incorrect administrator key.', 401);
        }

        const houses = await ensureHouses(env);
        return json({ houses });
      }

      if (method === 'GET' && path === '/api/admin/submissions') {
        if (!await requireAdmin(request, env)) return fail('Incorrect administrator key.', 401);
        const r = await env.DB.prepare(
          'SELECT id,name,owner_name,level,completed_json,inventory_json FROM houses WHERE owner_name IS NOT NULL ORDER BY id'
        ).all();
        const submissions = (r.results || []).map(h => {
          const record = inventoryRecord(h);
          return {
            houseId: h.id, houseName: h.name, resident: h.owner_name, level: h.level,
            completed: safeJson(h.completed_json, []), answers: record.answers, homework: record.homework
          };
        });
        return json({ submissions });
      }

      // ADMIN HOUSE ACTIONS
      if (method === 'POST' && path === '/api/admin/house-action') {
        if (!await requireAdmin(request, env)) {
          return fail('Incorrect administrator key.', 401);
        }

        const body = await readBody(request);
        const action = String(body.action || '');
        const sourceId = Number(body.house_id);

        if (body.confirmed !== true) {
          return fail('Explicit confirmation is required.', 400);
        }

        if (
          !Number.isInteger(sourceId) ||
          sourceId < 1 ||
          sourceId > 15
        ) {
          return fail('Choose a valid house.');
        }

        const source = await env.DB
          .prepare('SELECT * FROM houses WHERE id=?')
          .bind(sourceId)
          .first();

        if (!source) {
          return fail('House not found.', 404);
        }

        // RESET ONE SELECTED HOUSE
        if (action === 'reset') {
          const newCode = randomCode();

          const reset = await env.DB
            .prepare(`
              UPDATE houses
              SET
                code=?,
                owner_name=NULL,
                level=NULL,
                furniture_json='[]',
                completed_json='[]',
                inventory_json='[]',
                claimed_at=NULL,
                updated_at=CURRENT_TIMESTAMP
              WHERE
                id=?
                AND owner_name IS ?
                AND claimed_at IS ?
                AND code = ?
            `)
            .bind(
              newCode,
              sourceId,
              source.owner_name,
              source.claimed_at,
              source.code
            )
            .run();

          if (Number(reset?.meta?.changes || 0) !== 1) {
            return fail(
              'The house changed while this action was being confirmed. Refresh the admin list and try again.',
              409
            );
          }

          const updated = await env.DB
            .prepare('SELECT id,name,code,owner_name,level FROM houses WHERE id=?')
            .bind(sourceId)
            .first();

          return json({
            ok: true,
            action,
            house: updated,
            message: 'Only the selected house was reset. Its old access code has been revoked.'
          });
        }

        // TRANSFER RESIDENT TO AN EMPTY HOUSE
        if (action === 'transfer') {
          const targetId = Number(body.target_house_id);

          if (
            !Number.isInteger(targetId) ||
            targetId < 1 ||
            targetId > 15 ||
            targetId === sourceId
          ) {
            return fail('Choose a different destination house.');
          }

          if (!source.owner_name) {
            return fail('The selected source house has no resident.');
          }

          const target = await env.DB
            .prepare(`
              SELECT id,owner_name,furniture_json,completed_json,inventory_json
              FROM houses
              WHERE id=?
            `)
            .bind(targetId)
            .first();

          if (!target) {
            return fail('Destination house not found.', 404);
          }

          if (target.owner_name) {
            return fail(
              'The destination house is already occupied. Choose an empty house.'
            );
          }

          const targetHasData = [
            target.furniture_json,
            target.completed_json,
            target.inventory_json
          ].some(value => value && value !== '[]');

          if (targetHasData) {
            return fail(
              'The destination house contains saved data. Choose a completely empty house.'
            );
          }

          const movedAt = new Date().toISOString();
          const newSourceCode = randomCode();

          // One SQL UPDATE changes both houses together.
          // The WHERE conditions re-check the source and destination
          // immediately before the update.
          const result = await env.DB
            .prepare(`
              UPDATE houses
              SET
                owner_name = CASE
                  WHEN id = ? THEN ?
                  WHEN id = ? THEN NULL
                END,

                level = CASE
                  WHEN id = ? THEN ?
                  WHEN id = ? THEN NULL
                END,

                code = CASE
                  WHEN id = ? THEN ?
                  ELSE code
                END,

                furniture_json = CASE
                  WHEN id = ? THEN ?
                  WHEN id = ? THEN '[]'
                END,

                completed_json = CASE
                  WHEN id = ? THEN ?
                  WHEN id = ? THEN '[]'
                END,

                inventory_json = CASE
                  WHEN id = ? THEN ?
                  WHEN id = ? THEN '[]'
                END,

                claimed_at = CASE
                  WHEN id = ? THEN ?
                  WHEN id = ? THEN NULL
                END,

                updated_at = CURRENT_TIMESTAMP

              WHERE id IN (?, ?)

              AND EXISTS (
                SELECT 1
                FROM houses s
                JOIN houses t ON t.id = ?
                WHERE
                  s.id = ?
                  AND s.owner_name = ?
                  AND s.claimed_at IS ?
                  AND s.code = ?
                  AND t.owner_name IS NULL
                  AND COALESCE(t.furniture_json,'[]') = '[]'
                  AND COALESCE(t.completed_json,'[]') = '[]'
                  AND COALESCE(t.inventory_json,'[]') = '[]'
              )
            `)
            .bind(
              targetId, source.owner_name,
              sourceId,

              targetId, source.level || 'A1',
              sourceId,

              sourceId, newSourceCode,

              targetId, source.furniture_json || '[]',
              sourceId,

              targetId, source.completed_json || '[]',
              sourceId,

              targetId, source.inventory_json || '[]',
              sourceId,

              targetId, movedAt,
              sourceId,

              sourceId, targetId,

              targetId,
              sourceId,
              source.owner_name,
              source.claimed_at,
              source.code
            )
            .run();

          if (Number(result?.meta?.changes || 0) !== 2) {
            return fail(
              'The transfer could not be completed safely. Refresh the admin list and inspect both houses.',
              409
            );
          }

          const updated = await env.DB
            .prepare('SELECT id,name,code,owner_name,level FROM houses WHERE id=?')
            .bind(targetId)
            .first();

          return json({
            ok: true,
            action,
            from: sourceId,
            house: updated,
            message: 'Resident and progress moved. The old access code has been revoked.'
          });
        }

        return fail('Unknown house action.');
      }

      // PARTICIPANT ENTRY
      if (method === 'POST' && path === '/api/enter') {
        const body = await readBody(request);

        const id = Number(body.house_id);
        const code = String(body.code || '').trim().toUpperCase();
        const name = String(body.name || '').trim().slice(0, 32);
        const level = String(body.level || 'A1').toUpperCase();

        if (!Number.isInteger(id) || id < 1 || id > 15) {
          return fail('Choose a valid house.');
        }

        if (!name) {
          return fail('Enter your name.');
        }

        if (!['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(level)) {
          return fail('Choose a valid English level.');
        }

        const house = await getHouseByCode(env, code);

        if (!house) {
          return fail('This code is not valid. Check the code with your teacher.');
        }

        if (house.id !== id) {
          return fail(
            'This code belongs to a different house. Please choose the correct cottage.'
          );
        }

        if (!house.owner_name) {
          await env.DB
            .prepare(`
              UPDATE houses
              SET
                owner_name=?,
                level=?,
                claimed_at=CURRENT_TIMESTAMP,
                updated_at=CURRENT_TIMESTAMP
              WHERE id=? AND owner_name IS NULL AND code=?
            `)
            .bind(name, level, id, code)
            .run();
        }

        const saved = await env.DB
          .prepare('SELECT * FROM houses WHERE id=?')
          .bind(id)
          .first();

        if (!saved?.owner_name || saved.code !== code) {
          return fail('This house changed while you were entering it. Please refresh and try again.', 409);
        }

        return json({
          house: publicHouse(saved),
          progress: publicProgress(saved)
        });
      }

      // CURRENT PARTICIPANT SESSION
      if (method === 'GET' && path === '/api/me') {
        const code = request.headers.get('X-House-Code');
        const h = await getHouseByCode(env, code);

        if (!h || !h.owner_name) {
          return fail(
            'House session not found. Enter your private house code again.',
            401
          );
        }

        return json({
          house: publicHouse(h),
          progress: publicProgress(h)
        });
      }

      // HOUSE FURNITURE
      const houseMatch = path.match(/^\/api\/house\/(\d+)$/);

      if (
        houseMatch &&
        (method === 'GET' || method === 'PUT')
      ) {
        const id = Number(houseMatch[1]);
        const h = await getHouseByCode(
          env,
          request.headers.get('X-House-Code')
        );

        if (!h || h.id !== id || !h.owner_name) {
          return fail('This house code does not open this home.', 403);
        }

        if (method === 'GET') {
          return json({ house: publicHouse(h) });
        }

        const body = await readBody(request);

        const furniture = Array.isArray(body.furniture)
          ? body.furniture.slice(0, 40)
          : [];

        const clean = furniture.map(x => ({
          emoji: String(x.emoji || '🎁').slice(0, 8),
          x: Math.max(0, Math.min(100, Number(x.x) || 50)),
          y: Math.max(0, Math.min(100, Number(x.y) || 50))
        }));

        const savedWrite = await env.DB
          .prepare(`
            UPDATE houses
            SET furniture_json=?,updated_at=CURRENT_TIMESTAMP
            WHERE id=? AND code=? AND owner_name IS NOT NULL
          `)
          .bind(JSON.stringify(clean), id, h.code)
          .run();

        if (Number(savedWrite?.meta?.changes || 0) !== 1) {
          return fail('Your house session changed. Please sign in again before saving.', 401);
        }

        const saved = await env.DB
          .prepare('SELECT * FROM houses WHERE id=? AND code=?')
          .bind(id, h.code)
          .first();

        if (!saved) return fail('Your house session changed. Please sign in again.', 401);
        return json({ house: publicHouse(saved) });
      }

      // PARTICIPANT PROGRESS
      if (method === 'PUT' && path === '/api/progress') {
        const h = await getHouseByCode(
          env,
          request.headers.get('X-House-Code')
        );

        if (!h || !h.owner_name) {
          return fail('House session not found.', 401);
        }

        const body = await readBody(request);

        const completed = [
          ...new Set((Array.isArray(body.completed) ? body.completed : [])
            .map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 19))
        ].slice(0, 19);

        const previous = inventoryRecord(h);
        const rewards = (Array.isArray(body.inventory) ? body.inventory : previous.rewards)
          .filter(x => typeof x === 'string').map(x => x.slice(0, 60)).slice(0, 80);
        const cleanObject = (value, maxKeys, maxLength) => {
          const out = {};
          if (!value || typeof value !== 'object' || Array.isArray(value)) return out;
          for (const [key, val] of Object.entries(value).slice(0, maxKeys)) {
            if (typeof val === 'string') out[String(key).slice(0, 32)] = val.slice(0, maxLength);
            else if (typeof val === 'number' || typeof val === 'boolean') out[String(key).slice(0, 32)] = val;
            else if (val && typeof val === 'object' && !Array.isArray(val)) {
              const entry = {};
              for (const [k, v] of Object.entries(val).slice(0, 8)) {
                if (typeof v === 'string') entry[String(k).slice(0, 24)] = v.slice(0, maxLength);
                else if (typeof v === 'number' || typeof v === 'boolean') entry[String(k).slice(0, 24)] = v;
              }
              out[String(key).slice(0, 32)] = entry;
            }
          }
          return out;
        };
        const answers = body.answers === undefined ? previous.answers : cleanObject(body.answers, 20, 700);
        const homework = body.homework === undefined ? previous.homework : cleanObject(body.homework, 20, 1600);
        const personalSource = Array.isArray(body.personalTreeItems) ? body.personalTreeItems : previous.personalTreeItems;
        const personalTreeItems = personalSource.slice(0, 80).map((item, index) => ({
          id: String(item.id || `p-${h.id}-${index}`).slice(0, 48), name: String(item.name || 'Personal ornament').slice(0, 40),
          shape: ['star','bell','round','snowflake','gift'].includes(item.shape) ? item.shape : 'round',
          color: /^#[0-9a-f]{6}$/i.test(String(item.color || '')) ? item.color : '#e8bd68',
          x: Math.max(4, Math.min(96, Number(item.x) || 50)), y: Math.max(5, Math.min(94, Number(item.y) || 50))
        }));
        const messageSource = Array.isArray(body.messages) ? body.messages : previous.messages;
        const messages = messageSource.slice(-30).map((item, index) => ({
          id: String(item.id || `m-${h.id}-${index}`).slice(0, 48),
          toHouse: Math.max(1, Math.min(15, Number(item.toHouse) || 1)),
          kind: item.kind === 'challenge' ? 'challenge' : 'note',
          text: String(item.text || '').slice(0, 500), createdAt: String(item.createdAt || '').slice(0, 40)
        }));
        const treeSource = Array.isArray(body.treeItems) ? body.treeItems : previous.treeItems;
        const treeItems = treeSource.slice(0, 80).map((item, index) => ({
          id: String(item.id || `${h.id}-${index}`).slice(0, 48),
          name: String(item.name || 'Village ornament').slice(0, 40),
          shape: ['star','bell','round','snowflake','gift'].includes(item.shape) ? item.shape : 'round',
          color: /^#[0-9a-f]{6}$/i.test(String(item.color || '')) ? item.color : '#e8bd68',
          x: Math.max(4, Math.min(96, Number(item.x) || 50)),
          y: Math.max(5, Math.min(94, Number(item.y) || 50))
        }));
        const record = JSON.stringify({ rewards, answers, homework, treeItems, personalTreeItems, messages });
        const result = await env.DB
          .prepare(`
            UPDATE houses
            SET completed_json=?,inventory_json=?,updated_at=CURRENT_TIMESTAMP
            WHERE id=? AND code=? AND owner_name IS NOT NULL
          `)
          .bind(JSON.stringify(completed), record, h.id, h.code)
          .run();
        if (Number(result?.meta?.changes || 0) !== 1) {
          return fail('Your house session changed. Please sign in again before saving progress.', 401);
        }

        return json({ ok: true });
      }

      return fail('API endpoint not found.', 404);
    }

    return env.ASSETS.fetch(request);
  }
};
