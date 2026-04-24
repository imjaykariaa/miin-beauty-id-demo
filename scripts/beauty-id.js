// Beauty ID profile store (localStorage-backed). Used by every page.
window.BeautyID = (function () {
  const KEY = 'miin_beauty_id';

  const DEFAULT_ID = {
    created_at: null,
    name: null,
    phone: null,
    email: null,
    home_store: 'Barcelona · C/Bruc 49',
    skin_scans: [],   // { scored_at, channel, store, scores:[{name,value}], delta_note }
    hair_scans: [],
    shade_library: [], // { sku, shade_name, hex, saved_at, channel }
    routine: [],       // { type, skus:[] }
    history: [],       // { at, kind, label, channel }
    consent: { whatsapp: true, email: true },
  };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch { return null; }
  }
  function save(id) {
    localStorage.setItem(KEY, JSON.stringify(id));
    return id;
  }
  function ensure() {
    let id = load();
    if (!id) {
      id = Object.assign({}, DEFAULT_ID);
      id.created_at = new Date().toISOString();
      save(id);
    }
    return id;
  }
  function exists() { return !!load(); }
  function set(patch) {
    const id = ensure();
    Object.assign(id, patch);
    return save(id);
  }
  function pushEvent(kind, label, channel = 'web') {
    const id = ensure();
    id.history = id.history || [];
    id.history.unshift({ at: new Date().toISOString(), kind, label, channel });
    id.history = id.history.slice(0, 50);
    save(id);
  }
  function addSkinScan(scan) {
    const id = ensure();
    id.skin_scans.unshift(Object.assign({ scanned_at: new Date().toISOString(), channel: 'web' }, scan));
    pushEvent('skin', 'Skin analysis saved', scan.channel || 'web');
    return save(id);
  }
  function addHairScan(scan) {
    const id = ensure();
    id.hair_scans.unshift(Object.assign({ scanned_at: new Date().toISOString(), channel: 'web' }, scan));
    pushEvent('hair', 'Hair analysis saved', scan.channel || 'web');
    return save(id);
  }
  function addShade(entry) {
    const id = ensure();
    const idx = id.shade_library.findIndex(s => s.sku === entry.sku && s.shade_name === entry.shade_name);
    if (idx >= 0) id.shade_library.splice(idx, 1);
    id.shade_library.unshift(Object.assign({ saved_at: new Date().toISOString(), channel: 'web' }, entry));
    pushEvent('shade', `Saved shade: ${entry.shade_name}`, entry.channel || 'web');
    return save(id);
  }
  function setRoutine(type, skus) {
    const id = ensure();
    id.routine = id.routine.filter(r => r.type !== type);
    id.routine.push({ type, skus });
    return save(id);
  }
  function clear() { localStorage.removeItem(KEY); }

  return { load, save, ensure, exists, set, pushEvent, addSkinScan, addHairScan, addShade, setRoutine, clear };
})();

// Toast helper (global)
window.toast = function toast(msg) {
  let t = document.getElementById('__miin_toast');
  if (!t) {
    t = document.createElement('div');
    t.id = '__miin_toast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(window.__miin_toast_to);
  window.__miin_toast_to = setTimeout(() => t.classList.remove('show'), 2200);
};
