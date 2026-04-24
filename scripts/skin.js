// AI Skin Analysis — capture → 2-3s analyze → 14-concern score card → MiiN routine.
(function () {
  // 14 concerns from the original proposal to MiiN
  const CONCERNS_EN = [
    { key: 'hydration',    name: 'Hydration',    score: 74, strong: true },
    { key: 'pigmentation', name: 'Pigmentation', score: 38, weak: true },
    { key: 'pores',        name: 'Pores',        score: 52 },
    { key: 'wrinkles',     name: 'Wrinkles',     score: 81, strong: true },
    { key: 'redness',      name: 'Redness',      score: 46, weak: true },
    { key: 'oiliness',     name: 'Oil balance',  score: 58 },
    { key: 'texture',      name: 'Texture',      score: 67 },
    { key: 'elasticity',   name: 'Elasticity',   score: 78, strong: true },
    { key: 'darkcircles',  name: 'Dark circles', score: 44, weak: true },
    { key: 'radiance',     name: 'Radiance',     score: 71 },
    { key: 'acne',         name: 'Acne',         score: 62 },
    { key: 'fine_lines',   name: 'Fine lines',   score: 76 },
    { key: 'sensitivity',  name: 'Sensitivity',  score: 64 },
    { key: 'uv_damage',    name: 'UV damage',    score: 48, weak: true },
  ];
  const CONCERNS_ES = {
    hydration: 'Hidratación', pigmentation: 'Pigmentación', pores: 'Poros', wrinkles: 'Arrugas', redness: 'Rojeces',
    oiliness: 'Equilibrio graso', texture: 'Textura', elasticity: 'Elasticidad', darkcircles: 'Ojeras',
    radiance: 'Luminosidad', acne: 'Acné', fine_lines: 'Líneas finas', sensitivity: 'Sensibilidad', uv_damage: 'Daño UV',
  };
  // Which concerns get annotated visuals (the ones the reviewer expects to see detected on the face)
  const VIS_CONCERNS = ['hydration', 'pigmentation', 'pores', 'wrinkles', 'redness', 'uv_damage'];
  const VIS_DETAILS_EN = {
    hydration:    '3 zones detected · cheeks + forehead',
    pigmentation: '6 spots · forehead + cheekbones',
    pores:        'T-zone cluster · nose',
    wrinkles:     'Forehead lines + faint crow\u2019s-feet',
    redness:      'Diffuse on both cheeks',
    uv_damage:    'Upper-face pigment drift',
  };
  const VIS_DETAILS_ES = {
    hydration:    '3 zonas · mejillas + frente',
    pigmentation: '6 manchas · frente + pómulos',
    pores:        'Zona T · nariz',
    wrinkles:     'Líneas frontales + patas de gallo',
    redness:      'Difusa en ambas mejillas',
    uv_damage:    'Deriva de pigmento superior',
  };
  // Recommended MiiN routine for "dehydrated + pigmented skin" (our default case)
  const ROUTINE = [
    { step: 'Cleanse', brand: 'SKIN1004',  name: 'Madagascar Centella Foam', price: '€17.99', why: 'Calms without stripping',  img: 'assets/products/cleanser-centella-foam.jpg' },
    { step: 'Treat',   brand: 'Mediheal',  name: 'Pore Remedy PHA Serum',    price: '€24.99', why: 'Pores + PHA exfoliation',  img: 'assets/products/serum-pore-remedy.jpg' },
    { step: 'Moist.',  brand: 'Belif',     name: 'True Cream',               price: '€39.00', why: '+20 pts hydration in 2wk', img: 'assets/products/cream-true-moisturizing.jpg' },
    { step: 'Protect', brand: 'SKIN1004',  name: 'Centella Sun Essence',     price: '€22.99', why: 'Targets UV damage score',  img: 'assets/products/sunscreen-centella.jpg' },
  ];

  const flow = document.getElementById('skin-flow');
  if (!flow) return;

  const stage = flow.querySelector('.stage');
  const video = flow.querySelector('#skin-video');
  const canvasSnap = flow.querySelector('#skin-snap');
  const analyzeEl = flow.querySelector('.analyze-overlay');
  const result = document.getElementById('skin-result');
  let stream = null;

  // Open / close
  document.querySelectorAll('[data-open-skin]').forEach(b => b.addEventListener('click', open));
  flow.querySelector('.flow__back').addEventListener('click', close);

  async function open() {
    flow.classList.add('open');
    document.body.classList.add('flow-open');
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      video.srcObject = stream;
      video.play();
      flow.querySelector('.stage__placeholder').style.display = 'none';
      video.style.display = 'block';
    } catch (e) {
      flow.querySelector('.stage__placeholder').style.display = 'block';
      video.style.display = 'none';
    }
  }
  function close() {
    flow.classList.remove('open');
    document.body.classList.remove('flow-open');
    if (stream) stream.getTracks().forEach(t => t.stop());
    stream = null;
    analyzeEl.style.display = 'none';
  }

  // Shutter → analyze → result
  flow.querySelector('.shutter').addEventListener('click', () => {
    // Capture a frame (for the hero thumbnail in the result card)
    if (video.videoWidth) {
      canvasSnap.width = video.videoWidth; canvasSnap.height = video.videoHeight;
      canvasSnap.getContext('2d').drawImage(video, 0, 0);
    }
    analyzeEl.style.display = 'flex';
    setTimeout(() => {
      analyzeEl.style.display = 'none';
      showResult();
    }, 2400);
  });

  function showResult() {
    const lang = document.body.classList.contains('es') ? 'es' : 'en';

    // Annotated visuals per concern
    const viz = result.querySelector('.skin-viz');
    if (viz) {
      viz.innerHTML = VIS_CONCERNS.map(key => {
        const c = CONCERNS_EN.find(x => x.key === key);
        if (!c) return '';
        const name = lang === 'es' ? (CONCERNS_ES[key] || c.name) : c.name;
        const detail = lang === 'es' ? (VIS_DETAILS_ES[key] || '') : (VIS_DETAILS_EN[key] || '');
        const klass = c.weak ? 'weak' : c.strong ? 'strong' : '';
        return `
          <div class="sa-card">
            <div class="sa-card__image">
              <span class="sa-card__corner ${klass}">${c.score}/100</span>
              <img src="assets/hero-editorial.jpg" alt="">
              <div class="sa-overlay sa-overlay--${key}"></div>
            </div>
            <div class="sa-card__foot">
              <div class="sa-card__name">${name}</div>
              <div class="sa-card__detail">${detail}</div>
              <div class="sa-card__row">
                <div class="sa-card__bar ${klass}"><div style="width:${c.score}%"></div></div>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    // Fill scores
    const grid = result.querySelector('.score-grid');
    grid.innerHTML = CONCERNS_EN.map(c => `
      <div class="score-row ${c.weak ? 'weak' : c.strong ? 'strong' : ''}">
        <div class="score-row__name">${lang === 'es' ? (CONCERNS_ES[c.key] || c.name) : c.name}</div>
        <div class="score-row__val">${c.score}/100</div>
        <div class="score-bar"><div class="score-bar__fill" style="width:${c.score}%"></div></div>
      </div>
    `).join('');

    // Snapshot thumbnail
    const snap = result.querySelector('.result__hero-img');
    const hasSnap = canvasSnap.width > 0;
    if (hasSnap) {
      snap.innerHTML = '';
      snap.appendChild(Object.assign(document.createElement('img'), { src: canvasSnap.toDataURL('image/jpeg', 0.7), alt: '' }));
    } else {
      snap.innerHTML = '<div style="width:100%; height:100%; background: linear-gradient(135deg, var(--rose), var(--surface-warm));"></div>';
    }

    // Fill routine
    const rr = result.querySelector('.routine');
    rr.innerHTML = ROUTINE.map((r, i) => `
      <div class="product-card">
        <div class="routine__step-num">Step ${String(i+1).padStart(2,'0')} · ${r.step}</div>
        <div class="product-card__image"><img src="${r.img}" alt=""></div>
        <div class="product-card__brand">${r.brand}</div>
        <div class="product-card__name">${r.name}</div>
        <div class="product-card__price">${r.price}</div>
        <div class="routine__step-note">${r.why}</div>
      </div>
    `).join('');

    result.classList.add('open');
  }

  // Close result / save
  result.querySelector('.result__close').addEventListener('click', () => {
    result.classList.remove('open');
    close();
  });
  result.querySelector('#skin-save').addEventListener('click', () => {
    saveToBeautyId({
      kind: 'skin',
      scores: CONCERNS_EN.map(c => ({ name: c.name, value: c.score })),
      channel: 'web',
      delta_note: 'Hydration and UV damage flagged — routine matches these.',
    }, () => {
      if (typeof window.refreshBeautyProfile === 'function') {
        result.classList.remove('open'); close();
        setTimeout(() => { window.refreshBeautyProfile({ scrollTo: true }); }, 400);
      } else {
        setTimeout(() => { window.location.href = 'beauty-id.html'; }, 900);
      }
    });
  });
  result.querySelector('#skin-shop').addEventListener('click', () => {
    BeautyID.setRoutine('skin', ROUTINE.map(r => ({ brand: r.brand, name: r.name, price: r.price, img: r.img })));
    window.toast && window.toast(`4-step routine added to bag — €104.97`);
  });
})();
