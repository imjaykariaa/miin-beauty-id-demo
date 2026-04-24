// Bottom demo-nav chip + language toggle — present on every page
(function () {
  const PAGES = [
    { group: 'Pitch',           href: 'index.html',         label: 'Interactive pitch', hint: 'Hero + 3 capability demos' },
    // How it looks on your PDPs (the 3 capability examples)
    { group: 'On your PDPs',    href: 'pdp-serum.html',     label: 'Skincare PDP',      hint: 'Mediheal · Skin AI inline' },
    { group: 'On your PDPs',    href: 'pdp-shampoo.html',   label: 'Haircare PDP',      hint: 'Dr.FORHAIR · Hair AI inline' },
    { group: 'On your PDPs',    href: 'pdp-lipstick.html',  label: 'Makeup PDP',        hint: 'Laka · VTO inline' },
    // Compounding value
    { group: 'Beyond the scan', href: 'beauty-id.html',     label: 'Customer account',  hint: 'What the shopper sees · history tracking' },
    { group: 'Beyond the scan', href: 'store-mirror.html',  label: 'In-store mirror',   hint: 'Boutique self-serve kiosk' },
    { group: 'Beyond the scan', href: 'store-operator.html',label: 'Staff iPad',        hint: 'Associate dossier when shopper walks in' },
    { group: 'Beyond the scan', href: 'nudges.html',        label: 'WhatsApp + email',  hint: 'Triggered from the scan record' },
    // Brand-facing technical
    { group: 'For MiiN',        href: 'brand-data.html',    label: 'Data spec',         hint: 'What each scan captures · API' },
  ];

  const here = location.pathname.split('/').pop() || 'index.html';

  const root = document.createElement('div');
  root.id = 'demo-nav';
  root.innerHTML = `
    <button class="demo-nav__toggle" aria-expanded="false" aria-label="Demo navigator">
      <span class="demo-nav__pill">GlamAR × MiiN · demo</span>
      <span class="demo-nav__chev">▾</span>
    </button>
    <div class="demo-nav__panel" role="menu">
      <div class="demo-nav__head">
        <div>
          <div class="demo-nav__title">GlamAR × MiiN · B2C journey</div>
          <div class="demo-nav__sub">Click any screen to jump</div>
        </div>
        <div class="demo-nav__lang">
          <button data-lang="en" class="active">EN</button>
          <button data-lang="es">ES</button>
        </div>
      </div>
      <ol class="demo-nav__list">
        ${(() => {
          let html = '';
          let lastGroup = null;
          PAGES.forEach((p, i) => {
            if (p.group && p.group !== lastGroup) {
              html += `<li class="demo-nav__group">${p.group}</li>`;
              lastGroup = p.group;
            }
            html += `
              <li>
                <a href="${p.href}" class="${p.href === here ? 'active' : ''}">
                  <span class="demo-nav__num">${String(i + 1).padStart(2, '0')}</span>
                  <span class="demo-nav__label">${p.label}</span>
                  <span class="demo-nav__hint">${p.hint}</span>
                </a>
              </li>
            `;
          });
          return html;
        })()}
      </ol>
      <div class="demo-nav__foot">Reset demo state · <button id="demo-nav-reset">Clear Beauty ID</button></div>
    </div>
  `;

  const style = document.createElement('style');
  style.textContent = `
    #demo-nav { position: fixed; right: 16px; bottom: 16px; z-index: 900; font-family: var(--font-body); }
    .demo-nav__toggle {
      display: inline-flex; align-items: center; gap: 10px;
      background: var(--ink); color: #fff;
      padding: 10px 16px; border-radius: 999px;
      font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase;
      box-shadow: 0 8px 24px rgba(0,0,0,0.2);
    }
    .demo-nav__toggle:hover { background: #000; }
    .demo-nav__chev { transition: transform 180ms; display: inline-block; }
    #demo-nav[open] .demo-nav__chev { transform: rotate(180deg); }
    .demo-nav__panel {
      display: none;
      position: absolute;
      right: 0; bottom: 56px;
      width: 340px;
      background: #fff;
      border-radius: 16px;
      box-shadow: 0 24px 64px rgba(0,0,0,0.2);
      overflow: hidden;
      color: var(--ink);
    }
    #demo-nav[open] .demo-nav__panel { display: block; }
    .demo-nav__head { padding: 14px 16px; display: flex; justify-content: space-between; gap: 12px; border-bottom: 1px solid var(--border-light); align-items: flex-start; }
    .demo-nav__title { font-size: 13px; font-weight: 500; }
    .demo-nav__sub { font-size: 11px; color: var(--muted); margin-top: 2px; }
    .demo-nav__lang { display: flex; gap: 4px; }
    .demo-nav__lang button { font-size: 11px; padding: 4px 8px; border-radius: 999px; background: transparent; color: var(--muted); border: 1px solid transparent; }
    .demo-nav__lang button.active { background: var(--rose); color: var(--ink); }
    .demo-nav__list { margin: 0; padding: 8px 0; max-height: 340px; overflow-y: auto; list-style: none; }
    .demo-nav__list li a {
      display: grid; grid-template-columns: 28px 1fr; column-gap: 12px; row-gap: 0;
      padding: 8px 16px; text-decoration: none; color: var(--ink); font-size: 13px;
      align-items: center;
    }
    .demo-nav__list li a:hover { background: var(--surface); }
    .demo-nav__list li a.active { background: var(--rose); }
    .demo-nav__group { padding: 14px 16px 4px; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--rose-ink); font-weight: 500; }
    .demo-nav__num { font-family: var(--font-mono); font-size: 11px; color: var(--muted); }
    .demo-nav__label { font-weight: 500; }
    .demo-nav__hint { grid-column: 2; font-size: 11px; color: var(--muted); }
    .demo-nav__foot { padding: 10px 16px; border-top: 1px solid var(--border-light); font-size: 11px; color: var(--muted); display: flex; justify-content: space-between; align-items: center; }
    .demo-nav__foot button { font-size: 11px; text-decoration: underline; color: var(--muted); }
  `;
  document.head.appendChild(style);
  document.body.appendChild(root);

  const toggle = root.querySelector('.demo-nav__toggle');
  toggle.addEventListener('click', () => {
    const isOpen = root.hasAttribute('open');
    if (isOpen) root.removeAttribute('open'); else root.setAttribute('open', '');
    toggle.setAttribute('aria-expanded', String(!isOpen));
  });

  root.querySelectorAll('.demo-nav__lang button').forEach(btn => {
    btn.addEventListener('click', () => {
      const lang = btn.dataset.lang;
      root.querySelectorAll('.demo-nav__lang button').forEach(b => b.classList.toggle('active', b === btn));
      document.body.classList.toggle('es', lang === 'es');
      localStorage.setItem('miin_lang', lang);
    });
  });

  // Restore lang preference
  const savedLang = localStorage.getItem('miin_lang') || 'en';
  if (savedLang === 'es') {
    document.body.classList.add('es');
    root.querySelectorAll('.demo-nav__lang button').forEach(b => b.classList.toggle('active', b.dataset.lang === 'es'));
  }

  document.getElementById('demo-nav-reset').addEventListener('click', () => {
    if (confirm('Clear saved Beauty ID data?')) {
      localStorage.removeItem('miin_beauty_id');
      location.reload();
    }
  });
})();
