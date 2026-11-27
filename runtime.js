/* Claude 없이 돌아가게 하는 대체 런타임.
   index.html 은 window.claude.use(name) 로 db / room / user / downloads 를 부름.
   - room      : 공개 MQTT 중계 서버(WebSocket). 내용은 참여자 코드로 만든 키로 AES-GCM 암호화 → 중계 서버는 못 읽음
   - db        : 진행자 브라우저 localStorage (참여자 쪽은 쓰지 않음)
   - user      : 진행자는 항상 주인
   - downloads : 브라우저 일반 다운로드 */
(() => {
  const IS_PART = /^#join-/i.test(location.hash);
  const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  const NS = 'ivtool-web-v1';
  const HEARTBEAT = 3000, STALE = 30000;
  const enc = new TextEncoder(), dec = new TextDecoder();
  const rid = () => Math.random().toString(36).slice(2, 10);

  /* ── 암호화 ── */
  const keyCache = {};
  function keyFor(name) {
    if (!keyCache[name]) keyCache[name] = crypto.subtle.importKey('raw', enc.encode(name), 'PBKDF2', false, ['deriveKey'])
      .then(base => crypto.subtle.deriveKey({ name: 'PBKDF2', salt: enc.encode(NS), iterations: 150000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']));
    return keyCache[name];
  }
  async function topicFor(name) {
    const h = new Uint8Array(await crypto.subtle.digest('SHA-256', enc.encode(NS + '|' + name)));
    return NS + '/' + Array.from(h.slice(0, 12), b => b.toString(16).padStart(2, '0')).join('');
  }
  async function seal(name, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await keyFor(name), enc.encode(JSON.stringify(obj))));
    const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out;
  }
  async function open(name, buf) {
    const u = new Uint8Array(buf);
    const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, await keyFor(name), u.slice(12));
    return JSON.parse(dec.decode(pt));
  }

  /* ── MQTT 연결 (실패하면 다음 서버로) ── */
  let client = null, ready = null;
  const handlers = new Set();
  function connect() {
    if (ready) return ready;
    ready = new Promise(resolve => {
      let i = 0;
      const tryNext = () => {
        const url = BROKERS[i++ % BROKERS.length];
        const c = window.mqtt.connect(url, { clientId: 'iv_' + rid(), clean: true, reconnectPeriod: 2000, connectTimeout: 7000, keepalive: 30 });
        let ok = false;
        const giveUp = setTimeout(() => { if (!ok) { try { c.end(true); } catch (e) {} tryNext(); } }, 8000);
        c.on('connect', () => {
          ok = true; clearTimeout(giveUp); client = c; resolve(c);
          handlers.forEach(h => h.resub && h.resub());
        });
        c.on('message', (topic, payload) => handlers.forEach(h => h.onMsg(topic, payload)));
      };
      tryNext();
    });
    return ready;
  }
  window.__ivConnected = () => !!(client && client.connected);

  /* ── room ── */
  const room = {
    join(name) {
      const me = rid();
      let base = null, last = null, peers = new Map(), cbs = [], left = false, hb = null;
      const notify = () => { const now = Date.now(); for (const [k, p] of peers) if (now - p.at > STALE) peers.delete(k); const list = { peers: Array.from(peers.values()).map(p => ({ presence: p.presence })) }; cbs.forEach(cb => { try { cb(list); } catch (e) {} }); };
      const send = async () => { if (left || !last || !client || !base) return; try { client.publish(base + '/' + me, await seal(name, last), { qos: 0 }); } catch (e) {} };
      const h = {
        onMsg: async (topic, payload) => {
          if (!base || !topic.startsWith(base + '/')) return;
          const who = topic.slice(base.length + 1); if (who === me) return;
          try { const presence = await open(name, payload); peers.set(who, { presence, at: Date.now() }); notify(); } catch (e) {}
        },
        resub: () => { if (base && client) client.subscribe(base + '/+', { qos: 0 }); send(); },
      };
      handlers.add(h);
      const sub = {
        presence(obj) { last = obj; return send(); },
        onPeers(cb) { cbs.push(cb); },
        leave() { left = true; clearInterval(hb); handlers.delete(h); if (client && base) client.unsubscribe(base + '/+'); return Promise.resolve(); },
      };
      return topicFor(name).then(t => {
        base = t; connect().then(() => h.resub());
        hb = setInterval(() => { send(); notify(); }, HEARTBEAT);
        return sub;
      });
    },
  };

  /* ── db (localStorage) ── */
  const LS = 'ivtool-db:';
  const lsGet = p => { try { const v = localStorage.getItem(LS + p); return v ? JSON.parse(v) : null; } catch (e) { return null; } };
  const lsKeys = prefix => { const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(LS + prefix + '/')) { const rest = k.slice(LS.length + prefix.length + 1); if (!rest.includes('/')) out.push(rest); } } } catch (e) {} return out; };
  const snapDoc = (id, v) => ({ id, exists: v != null, data: () => v });
  function docRef(path) {
    const live = path.startsWith('live/'); // 실시간 상태는 room 으로 보내므로 저장하지 않음
    return {
      set(v) { if (live) return Promise.resolve(); try { localStorage.setItem(LS + path, JSON.stringify(v)); return Promise.resolve(); } catch (e) { return Promise.reject(e); } },
      get() { return Promise.resolve(snapDoc(path.split('/').pop(), lsGet(path))); },
      delete() { try { localStorage.removeItem(LS + path); } catch (e) {} return Promise.resolve(); },
      onSnapshot() { return () => {}; },
    };
  }
  function query(path, q) {
    const run = () => {
      let docs = lsKeys(path).map(id => ({ id, v: lsGet(path + '/' + id) })).filter(d => d.v != null);
      q.where.forEach(([f, , val]) => { docs = docs.filter(d => d.v[f] === val); });
      if (q.order) { const [f, dir] = q.order; docs.sort((a, b) => (a.v[f] > b.v[f] ? 1 : a.v[f] < b.v[f] ? -1 : 0) * (dir === 'desc' ? -1 : 1)); }
      if (q.limit) docs = docs.slice(0, q.limit);
      return { docs: docs.map(d => snapDoc(d.id, d.v)), size: docs.length, empty: !docs.length };
    };
    return {
      where(f, op, v) { return query(path, Object.assign({}, q, { where: q.where.concat([[f, op, v]]) })); },
      orderBy(f, dir) { return query(path, Object.assign({}, q, { order: [f, dir || 'asc'] })); },
      limit(n) { return query(path, Object.assign({}, q, { limit: n })); },
      get() { return Promise.resolve(run()); },
      onSnapshot() { return () => {}; },
      doc(id) { return docRef(path + '/' + id); },
    };
  }
  const db = { doc: docRef, collection: p => query(p, { where: [] }) };

  /* ── downloads ── */
  const downloads = {
    save({ filename, data }) {
      const blob = data instanceof Blob ? data : new Blob([data]);
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename || 'download';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      return Promise.resolve();
    },
  };
  const user = { isOwner: () => true, canEdit: () => true };

  window.claude = {
    use(name) {
      if (name === 'room') return window.mqtt && window.crypto && crypto.subtle ? Promise.resolve(room) : Promise.reject(new Error('no-room'));
      if (name === 'db') return IS_PART ? Promise.reject(new Error('no-db')) : Promise.resolve(db);
      if (name === 'user') return IS_PART ? Promise.reject(new Error('no-user')) : Promise.resolve(user);
      if (name === 'downloads') return Promise.resolve(downloads);
      return Promise.reject(new Error('unsupported'));
    },
  };
})();
