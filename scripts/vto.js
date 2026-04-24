// Makeup VTO — camera live preview + lip shade overlay + bottom sheet.
// Now supports multiple lip products (data-product on trigger).
(function () {
  const PRODUCTS = {
    'laka-fruity-glam': {
      brand: 'Laka', name: 'Fruity Glam Tint', finish: 'Glossy', price: '€15.99',
      img: 'assets/products/lipstick-fruity-glam.jpg',
      shades: [
        { id: 'apple',  name: 'Apple Crush',  sub: '#101', hex: '#C04040' },
        { id: 'cherry', name: 'Cherry Bomb',  sub: '#102', hex: '#A02235' },
        { id: 'peach',  name: 'Peach Mong',   sub: '#103', hex: '#D06256' },
        { id: 'plum',   name: 'Plum Pick',    sub: '#104', hex: '#8A3A55' },
        { id: 'figgy',  name: 'Figgy Pop',    sub: '#105', hex: '#7A2A3E' },
        { id: 'stelli', name: 'Stelli',       sub: '#106', hex: '#B4514E' },
        { id: 'mellow', name: 'Mellow',       sub: '#107', hex: '#CE7663' },
        { id: 'berry',  name: 'Berry Up',     sub: '#108', hex: '#7F2E40' },
      ],
    },
    'romand-thin-glow': {
      brand: 'Romand', name: 'Thin Glow Tint', finish: 'Satin', price: '€17.99',
      img: 'assets/products/lipstick-thin-glow.jpg',
      shades: [
        { id: 'milk',   name: 'Milk Fig',     sub: '#01', hex: '#B86D5E' },
        { id: 'rose',   name: 'Dusty Rose',   sub: '#02', hex: '#A65560' },
        { id: 'mauve',  name: 'Mauve Nude',   sub: '#03', hex: '#8F4D58' },
        { id: 'pomegr', name: 'Pomegranate',  sub: '#04', hex: '#7A2D3E' },
        { id: 'brown',  name: 'Brown Sugar',  sub: '#05', hex: '#6B3A32' },
        { id: 'burgun', name: 'Burgundy',     sub: '#06', hex: '#5E2230' },
      ],
    },
    'unleashia-bonding': {
      brand: 'Unleashia', name: 'Bonding Glow Lipstick', finish: 'Satin', price: '€22.00',
      img: 'assets/products/lipstick-bonding-glow.jpg',
      shades: [
        { id: 'honey', name: 'Honey Butter',  sub: '#01', hex: '#C26E3B' },
        { id: 'peach', name: 'Juicy Peach',   sub: '#02', hex: '#D96A53' },
        { id: 'red',   name: 'Red Bonding',   sub: '#03', hex: '#B03037' },
        { id: 'plum',  name: 'Plum Muse',     sub: '#04', hex: '#86364D' },
        { id: 'wine',  name: 'Wine Kiss',     sub: '#05', hex: '#5E1F34' },
        { id: 'nude',  name: 'Bare Skin',     sub: '#06', hex: '#A8634F' },
        { id: 'rose',  name: 'Petal Rose',    sub: '#07', hex: '#BE5260' },
        { id: 'berry', name: 'Berry Glow',    sub: '#08', hex: '#872C4B' },
      ],
    },
  };

  const flow = document.getElementById('vto-flow');
  if (!flow) return;

  const shadeRail = flow.querySelector('#vto-shades');
  const finishRow = flow.querySelector('#vto-finishes');
  const otherList = flow.querySelector('#vto-others');
  const stage = flow.querySelector('.stage');
  const canvas = flow.querySelector('#vto-canvas');
  const video = flow.querySelector('#vto-video');
  const titleEl = flow.querySelector('.flow__title-main');

  let currentProductId = 'laka-fruity-glam';
  let active = PRODUCTS[currentProductId].shades[0];
  let stream = null;

  function setProduct(productId) {
    if (!PRODUCTS[productId]) return;
    currentProductId = productId;
    active = PRODUCTS[productId].shades[0];
    renderSheet();
    updateTitle();
    render();
  }

  function updateTitle() {
    const p = PRODUCTS[currentProductId];
    titleEl.textContent = `${p.brand} · ${p.name} · ${active.name}`;
  }

  function renderSheet() {
    const p = PRODUCTS[currentProductId];
    shadeRail.innerHTML = p.shades.map((s, i) => `
      <button class="shade ${i === 0 ? 'active' : ''}" data-id="${s.id}" aria-label="${s.name}">
        <span class="shade__dot" style="background:${s.hex}"></span>
        <span class="shade__name">${s.name}</span>
        <span class="shade__sub">${s.sub}</span>
      </button>
    `).join('');
    shadeRail.querySelectorAll('.shade').forEach(el => {
      el.addEventListener('click', () => {
        shadeRail.querySelectorAll('.shade').forEach(x => x.classList.remove('active'));
        el.classList.add('active');
        active = p.shades.find(s => s.id === el.dataset.id);
        updateTitle();
        render();
      });
    });

    // "Other lip products" = the other two products
    const others = Object.entries(PRODUCTS).filter(([id]) => id !== currentProductId);
    otherList.innerHTML = others.map(([id, o]) => `
      <a class="rec-card" href="#" data-switch="${id}">
        <span class="rec-card__img"><img src="${o.img}" alt=""></span>
        <span class="rec-card__text">
          <span class="rec-card__brand">${o.brand}</span>
          <span class="rec-card__name">${o.name}</span>
          <span class="rec-card__meta">${o.finish} · ${o.shades.length} shades</span>
        </span>
        <span class="rec-card__price">${o.price}</span>
      </a>
    `).join('');
    otherList.querySelectorAll('[data-switch]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        setProduct(el.dataset.switch);
        // jump back to Shades tab
        flow.querySelector('.sheet__tab[data-tab="shades"]').click();
      });
    });
  }

  // Finishes (static buttons)
  if (!finishRow.children.length) {
    ['Matte', 'Satin', 'Gloss'].forEach((f, i) => {
      const b = document.createElement('button');
      b.className = 'finish-pill' + (i === 1 ? ' active' : '');
      b.textContent = f;
      b.addEventListener('click', () => {
        finishRow.querySelectorAll('.finish-pill').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
      });
      finishRow.appendChild(b);
    });
  }

  // Tabs
  flow.querySelectorAll('.sheet__tab').forEach(t => {
    t.addEventListener('click', () => {
      flow.querySelectorAll('.sheet__tab').forEach(x => x.classList.remove('active'));
      flow.querySelectorAll('.sheet__panel').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      flow.querySelector('#vto-panel-' + t.dataset.tab).classList.add('active');
    });
  });

  // Open / close
  document.querySelectorAll('[data-open-vto]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = btn.getAttribute('data-product');
      if (p && PRODUCTS[p]) setProduct(p);
      else { renderSheet(); updateTitle(); }
      open();
    });
  });
  flow.querySelector('.flow__back').addEventListener('click', close);

  function open() {
    flow.classList.add('open');
    document.body.classList.add('flow-open');
    startCamera();
  }
  function close() {
    flow.classList.remove('open');
    document.body.classList.remove('flow-open');
    stopCamera();
  }
  async function startCamera() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 } }, audio: false });
      video.srcObject = stream;
      video.play();
      flow.querySelector('.stage__placeholder').style.display = 'none';
      video.style.display = 'block';
      render();
    } catch (err) {
      flow.querySelector('.stage__placeholder').style.display = 'block';
      video.style.display = 'none';
    }
  }
  function stopCamera() {
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
  }

  function render() {
    if (!canvas) return;
    const w = stage.clientWidth, h = stage.clientHeight;
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.62;
    const lipW = Math.min(120, w * 0.16), lipH = lipW * 0.42;
    ctx.beginPath();
    ctx.moveTo(cx - lipW, cy);
    ctx.bezierCurveTo(cx - lipW * 0.8, cy - lipH * 0.8, cx - lipW * 0.2, cy - lipH * 1.1, cx, cy - lipH * 0.45);
    ctx.bezierCurveTo(cx + lipW * 0.2, cy - lipH * 1.1, cx + lipW * 0.8, cy - lipH * 0.8, cx + lipW, cy);
    ctx.bezierCurveTo(cx + lipW * 0.6, cy + lipH * 0.9, cx - lipW * 0.6, cy + lipH * 0.9, cx - lipW, cy);
    ctx.closePath();
    ctx.fillStyle = active.hex;
    ctx.globalAlpha = 0.55;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  window.addEventListener('resize', render);

  // Initial render
  renderSheet();
  updateTitle();

  // Save / bag
  flow.querySelector('#vto-save').addEventListener('click', () => {
    const p = PRODUCTS[currentProductId];
    saveToBeautyId({
      kind: 'shade',
      sku: currentProductId,
      shade_name: `${p.brand} · ${active.name}`,
      hex: active.hex,
      channel: 'web',
    }, () => {
      if (typeof window.refreshBeautyProfile === 'function') {
        close();
        setTimeout(() => { window.refreshBeautyProfile({ scrollTo: true }); }, 400);
      }
    });
  });
  flow.querySelector('#vto-bag').addEventListener('click', () => {
    const p = PRODUCTS[currentProductId];
    window.toast && window.toast(`Added: ${p.brand} · ${p.name} · ${active.name}`);
  });
})();
