// AI Hair Analysis — photo of hair/scalp → 6-dim score → MiiN hair routine.
(function () {
  const CONCERNS_EN = [
    { key: 'scalp',    name: 'Scalp health',  score: 52, weak: true },
    { key: 'density',  name: 'Density',       score: 68 },
    { key: 'dryness',  name: 'Moisture',      score: 41, weak: true },
    { key: 'damage',   name: 'Damage',        score: 58 },
    { key: 'frizz',    name: 'Frizz',         score: 63 },
    { key: 'oiliness', name: 'Oil balance',   score: 72, strong: true },
  ];
  const CONCERNS_ES = {
    scalp: 'Cuero cabelludo', density: 'Densidad', dryness: 'Hidratación', damage: 'Daño', frizz: 'Encrespamiento', oiliness: 'Equilibrio graso',
  };
  const ROUTINE = [
    { step: 'Cleanse',   brand: 'Dr.FORHAIR',  name: 'Rosemary Scalp Scaling Shampoo', price: '€21.99', why: 'Rebalances scalp score',     img: 'assets/products/shampoo-rosemary.jpg' },
    { step: 'Nourish',   brand: 'AROMATICA',   name: 'Real Argan Repairing Shampoo',   price: '€19.99', why: 'Restores moisture',          img: 'assets/products/shampoo-argan.jpg' },
    { step: 'Treat',     brand: 'Dr.FORHAIR',  name: 'Real Tamanu Scalp Shampoo',      price: '€21.99', why: 'Soothes frizz',              img: 'assets/products/shampoo-tamanu.jpg' },
    { step: 'Strengthen',brand: 'Mise en Scène',name: 'Beer Yeast Shampoo',            price: '€16.99', why: 'Fortifies density',          img: 'assets/products/shampoo-beer-yeast.jpg' },
  ];

  const flow = document.getElementById('hair-flow');
  if (!flow) return;

  const video = flow.querySelector('#hair-video');
  const canvasSnap = flow.querySelector('#hair-snap');
  const analyzeEl = flow.querySelector('.analyze-overlay');
  const result = document.getElementById('hair-result');
  let stream = null;

  document.querySelectorAll('[data-open-hair]').forEach(b => b.addEventListener('click', open));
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

  flow.querySelector('.shutter').addEventListener('click', () => {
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
    result.querySelector('.score-grid').innerHTML = CONCERNS_EN.map(c => `
      <div class="score-row ${c.weak ? 'weak' : c.strong ? 'strong' : ''}">
        <div class="score-row__name">${lang === 'es' ? (CONCERNS_ES[c.key] || c.name) : c.name}</div>
        <div class="score-row__val">${c.score}/100</div>
        <div class="score-bar"><div class="score-bar__fill" style="width:${c.score}%"></div></div>
      </div>
    `).join('');
    const snap = result.querySelector('.result__hero-img');
    if (canvasSnap.width > 0) {
      snap.innerHTML = '';
      snap.appendChild(Object.assign(document.createElement('img'), { src: canvasSnap.toDataURL('image/jpeg', 0.7), alt: '' }));
    } else {
      snap.innerHTML = '<div style="width:100%; height:100%; background: linear-gradient(135deg, var(--sage), var(--surface-warm));"></div>';
    }
    result.querySelector('.routine').innerHTML = ROUTINE.map((r, i) => `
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

  result.querySelector('.result__close').addEventListener('click', () => { result.classList.remove('open'); close(); });
  result.querySelector('#hair-save').addEventListener('click', () => {
    saveToBeautyId({
      kind: 'hair',
      scores: CONCERNS_EN.map(c => ({ name: c.name, value: c.score })),
      channel: 'web',
    }, () => {
      if (typeof window.refreshBeautyProfile === 'function') {
        result.classList.remove('open'); close();
        setTimeout(() => { window.refreshBeautyProfile({ scrollTo: true }); }, 400);
      } else {
        setTimeout(() => { window.location.href = 'beauty-id.html'; }, 900);
      }
    });
  });
  result.querySelector('#hair-shop').addEventListener('click', () => {
    BeautyID.setRoutine('hair', ROUTINE);
    window.toast && window.toast('4-step hair routine added to bag — €80.96');
  });
})();
