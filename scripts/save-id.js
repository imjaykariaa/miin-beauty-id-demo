// Shared "Save to Beauty ID" inline prompt.
// Called from VTO / Skin AI / Hair AI at the moment the user saves a result.
// First save captures phone (creates profile); subsequent saves are instant.
window.saveToBeautyId = function saveToBeautyId(payload, onDone) {
  const existing = BeautyID.load();
  if (existing && existing.phone) {
    commit(existing.phone, existing.name || 'Sara');
    return;
  }

  const host = document.createElement('div');
  host.className = 'save-id-overlay';
  host.innerHTML = `
    <div class="save-id">
      <button class="save-id__close" aria-label="Close">×</button>
      <div class="save-id__eyebrow">MiiN Beauty ID</div>
      <h3 class="save-id__title">
        <span class="lang-en">Save this to your glow.</span>
        <span class="lang-es">Guárdalo en tu glow.</span>
      </h3>
      <p class="save-id__sub">
        <span class="lang-en">Enter your phone — we'll remember your scan, shades and routine, and WhatsApp you when it's time to refill. Unsubscribe anytime.</span>
        <span class="lang-es">Introduce tu teléfono — recordaremos tu escaneo, tonos y rutina, y te avisaremos por WhatsApp cuando toque reponer. Date de baja cuando quieras.</span>
      </p>
      <form class="save-id__form">
        <label class="save-id__input">
          <span class="save-id__flag">🇪🇸 +34</span>
          <input type="tel" name="phone" placeholder="612 345 678" required inputmode="tel" maxlength="14" autocomplete="tel">
        </label>
        <label class="save-id__row">
          <input type="checkbox" checked> <span><span class="lang-en">WhatsApp nudges (refill & new drops)</span><span class="lang-es">Avisos por WhatsApp (reposición & novedades)</span></span>
        </label>
        <button type="submit" class="btn btn--primary btn--block">
          <span class="lang-en">Save to Beauty ID</span><span class="lang-es">Guardar en Beauty ID</span>
        </button>
        <button type="button" class="save-id__skip">
          <span class="lang-en">Skip for now</span><span class="lang-es">Ahora no</span>
        </button>
      </form>
      <div class="save-id__foot">
        <span class="lang-en">Your data stays in the EU · GDPR</span>
        <span class="lang-es">Tus datos en la UE · RGPD</span>
      </div>
    </div>
  `;
  document.body.appendChild(host);
  requestAnimationFrame(() => host.classList.add('open'));

  const close = () => { host.classList.remove('open'); setTimeout(() => host.remove(), 220); };
  host.querySelector('.save-id__close').addEventListener('click', close);
  host.querySelector('.save-id__skip').addEventListener('click', () => {
    // still save the scan locally, without phone
    commit(null, 'You');
    close();
  });
  host.querySelector('.save-id__form').addEventListener('submit', (e) => {
    e.preventDefault();
    const phone = host.querySelector('input[name=phone]').value.trim();
    if (!phone) return;
    commit('+34 ' + phone, inferName(phone));
    close();
  });

  function inferName(phone) {
    // Mock: always "Sara" since that's MiiN's real-world champion — makes the pitch land
    return 'Sara';
  }

  function commit(phone, name) {
    BeautyID.set({
      phone: phone,
      name: name,
      home_store: 'Barcelona · C/Bruc 49',
    });
    if (payload && payload.kind === 'skin') BeautyID.addSkinScan(payload);
    if (payload && payload.kind === 'hair') BeautyID.addHairScan(payload);
    if (payload && payload.kind === 'shade') BeautyID.addShade(payload);
    window.toast && window.toast(phone ? `Saved · we'll WhatsApp ${name} at ${phone}` : 'Saved locally');
    if (onDone) onDone();
  }
};

// Inject minimal CSS for the overlay (so any page gets it for free)
(function injectCss() {
  const css = `
    .save-id-overlay {
      position: fixed; inset: 0; z-index: 300;
      background: rgba(20,20,20,0.55);
      display: flex; align-items: flex-end; justify-content: center;
      padding: 0; opacity: 0; pointer-events: none;
      transition: opacity 200ms ease;
    }
    .save-id-overlay.open { opacity: 1; pointer-events: auto; }
    .save-id {
      background: #fff; color: var(--ink);
      width: 100%; max-width: 460px;
      border-top-left-radius: 20px; border-top-right-radius: 20px;
      padding: 22px 22px 22px; position: relative;
      transform: translateY(24px); transition: transform 220ms ease;
      margin-bottom: 0;
    }
    .save-id-overlay.open .save-id { transform: translateY(0); }
    @media (min-width: 760px) {
      .save-id-overlay { align-items: center; padding: 24px; }
      .save-id { border-radius: 16px; }
    }
    .save-id__close {
      position: absolute; top: 12px; right: 12px;
      width: 32px; height: 32px; border-radius: 50%;
      font-size: 20px; color: var(--muted);
    }
    .save-id__close:hover { background: var(--surface); }
    .save-id__eyebrow { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--rose-ink); font-family: var(--font-body); }
    .save-id__title { font-family: var(--font-display); font-size: 26px; line-height: 1.1; margin: 8px 0 10px; }
    .save-id__sub { font-size: 13px; color: var(--ink-soft); margin: 0 0 18px; line-height: 1.5; }
    .save-id__form { display: flex; flex-direction: column; gap: 12px; }
    .save-id__input {
      display: flex; align-items: center;
      border: 1px solid var(--border); border-radius: 12px;
      overflow: hidden;
    }
    .save-id__input:focus-within { border-color: var(--ink); }
    .save-id__flag { padding: 12px 14px; background: var(--surface-warm); border-right: 1px solid var(--border-light); font-size: 14px; }
    .save-id__input input { flex: 1; padding: 12px 14px; border: 0; outline: none; font-size: 15px; }
    .save-id__row { font-size: 12px; color: var(--ink-soft); display: flex; align-items: center; gap: 8px; }
    .save-id__skip {
      background: transparent; color: var(--muted); font-size: 12px; padding: 8px 0;
    }
    .save-id__foot { font-size: 10px; letter-spacing: 0.08em; color: var(--muted); margin-top: 12px; text-align: center; text-transform: uppercase; }
  `;
  const s = document.createElement('style');
  s.textContent = css;
  document.head.appendChild(s);
})();
