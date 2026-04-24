// Shared scan-modal injector. Any page that includes this script + the
// corresponding scan scripts (skin.js / hair.js / vto.js) gets the 3 modals.
// Skips injection if the page already has the modals inline (e.g. PDPs).
(function () {
  if (document.getElementById('skin-flow') || document.getElementById('hair-flow') || document.getElementById('vto-flow')) {
    return; // already present
  }
  const html = `
<div id="skin-flow" class="flow">
  <div class="flow__header">
    <button class="flow__back" aria-label="Back">←</button>
    <div class="flow__title">
      <small>MiiN</small>
      <div class="flow__title-main"><span class="lang-en">Skin analysis · 14 concerns</span><span class="lang-es">Análisis de piel · 14 factores</span></div>
    </div>
    <button class="flow__help" aria-label="Help">?</button>
  </div>
  <div class="stage">
    <video id="skin-video" autoplay muted playsinline style="display:none"></video>
    <canvas id="skin-snap" style="display:none"></canvas>
    <div class="stage__placeholder">
      <h3><span class="lang-en">Centre your face in the frame</span><span class="lang-es">Centra tu cara</span></h3>
      <p><span class="lang-en">Good light, no make-up. ~5 seconds — nothing leaves your device.</span><span class="lang-es">Buena luz, sin maquillaje. ~5 segundos.</span></p>
      <button class="btn btn--rose" onclick="navigator.mediaDevices.getUserMedia({video:true}).then(s=>{s.getTracks().forEach(t=>t.stop());location.reload()})"><span class="lang-en">Enable camera</span><span class="lang-es">Activar cámara</span></button>
    </div>
    <div class="analyze-overlay" style="display:none;">
      <div class="ring"></div>
      <div class="label"><span class="lang-en">Analysing 14 skin dimensions…</span><span class="lang-es">Analizando 14 factores…</span></div>
      <div class="sub"><span class="lang-en">Hydration · pigment · pores · texture</span><span class="lang-es">Hidratación · pigmento · poros</span></div>
    </div>
  </div>
  <div class="shutter-row" style="--sheet-h: 160px;">
    <div style="width:90px;"></div>
    <button class="shutter" aria-label="Capture"></button>
    <div style="width:90px;"></div>
  </div>
  <div class="sheet" style="max-height: 140px;">
    <p style="text-align:center; font-size:13px; color:var(--muted); margin:0; line-height:1.5;">
      <span class="lang-en">Tap the shutter when you're centred. Results in 3 seconds.</span>
      <span class="lang-es">Pulsa el disparador cuando estés centrada.</span>
    </p>
  </div>
</div>

<div id="skin-result" class="result">
  <div class="result__hero">
    <div class="result__hero-img"></div>
    <div>
      <div class="eyebrow"><span class="lang-en">Your skin today</span><span class="lang-es">Tu piel hoy</span></div>
      <h2><span class="lang-en">Hydrated but <em style="font-style:italic;">UV-fatigued</em>.</span><span class="lang-es">Hidratada pero con <em style="font-style:italic;">fatiga UV</em>.</span></h2>
      <p style="font-size:13px; color:var(--muted); margin:6px 0 0;"><span class="lang-en">14 skin dimensions · 24 April · Web scan</span><span class="lang-es">14 factores · 24 abril · Web</span></p>
    </div>
    <button class="result__close" style="margin-left:auto;" aria-label="Close">×</button>
  </div>
  <div class="result__body">
    <div>
      <h3><span class="lang-en">What we see in your skin</span><span class="lang-es">Lo que vemos en tu piel</span></h3>
      <p style="font-size:13px; color:var(--ink-soft); margin:-4px 0 18px; max-width:640px;"><span class="lang-en">Each card highlights where the scan detected that concern. Dummy annotations here — production overlays use real face landmarks.</span><span class="lang-es">Cada tarjeta marca dónde se detectó ese factor.</span></p>
      <div class="skin-viz"></div>
    </div>
    <div>
      <h3><span class="lang-en">14-point skin score</span><span class="lang-es">Puntuación en 14 puntos</span></h3>
      <div class="score-grid"></div>
    </div>
    <div>
      <h3><span class="lang-en">Your MiiN routine · 4 steps</span><span class="lang-es">Tu rutina · 4 pasos</span></h3>
      <p style="font-size:13px; color:var(--ink-soft); margin:-4px 0 16px; max-width:640px;">
        <span class="lang-en">Matched to your <strong>dehydration</strong> and <strong>UV damage</strong> scores.</span>
        <span class="lang-es">Elegidos por tu <strong>deshidratación</strong> y <strong>daño UV</strong>.</span>
      </p>
      <div class="routine"></div>
    </div>
  </div>
  <div class="result__actions">
    <button id="skin-save" class="btn btn--outline"><span class="lang-en">Save to Beauty ID</span><span class="lang-es">Guardar en Beauty ID</span></button>
    <button id="skin-shop" class="btn btn--primary"><span class="lang-en">Shop my routine · €104.97</span><span class="lang-es">Comprar · €104,97</span></button>
  </div>
</div>

<div id="hair-flow" class="flow">
  <div class="flow__header">
    <button class="flow__back" aria-label="Back">←</button>
    <div class="flow__title">
      <small>MiiN</small>
      <div class="flow__title-main"><span class="lang-en">Hair & scalp analysis · 6 dimensions</span><span class="lang-es">Análisis de cabello · 6 factores</span></div>
    </div>
    <button class="flow__help" aria-label="Help">?</button>
  </div>
  <div class="stage">
    <video id="hair-video" autoplay muted playsinline style="display:none"></video>
    <canvas id="hair-snap" style="display:none"></canvas>
    <div class="stage__placeholder">
      <h3><span class="lang-en">Flip to back camera, then scan your scalp</span><span class="lang-es">Cámara trasera, enfoca el cuero cabelludo</span></h3>
      <p><span class="lang-en">Part your hair in one spot. Good overhead light.</span><span class="lang-es">Separa el pelo en un punto. Buena luz cenital.</span></p>
      <button class="btn btn--rose" onclick="navigator.mediaDevices.getUserMedia({video:true}).then(s=>{s.getTracks().forEach(t=>t.stop());location.reload()})"><span class="lang-en">Enable camera</span><span class="lang-es">Activar cámara</span></button>
    </div>
    <div class="analyze-overlay" style="display:none;">
      <div class="ring"></div>
      <div class="label"><span class="lang-en">Analysing scalp & strands…</span><span class="lang-es">Analizando cuero cabelludo…</span></div>
      <div class="sub"><span class="lang-en">Density · moisture · frizz · damage</span><span class="lang-es">Densidad · hidratación · frizz</span></div>
    </div>
  </div>
  <div class="shutter-row" style="--sheet-h: 140px;">
    <div style="width:90px;"></div>
    <button class="shutter" aria-label="Capture"></button>
    <div style="width:90px;"></div>
  </div>
  <div class="sheet" style="max-height: 120px;">
    <p style="text-align:center; font-size:13px; color:var(--muted); margin:0; line-height:1.5;">
      <span class="lang-en">Tap when the parting is in view. 6 hair dimensions.</span>
      <span class="lang-es">Pulsa cuando veas la raya.</span>
    </p>
  </div>
</div>

<div id="hair-result" class="result">
  <div class="result__hero">
    <div class="result__hero-img"></div>
    <div>
      <div class="eyebrow"><span class="lang-en">Your hair today</span><span class="lang-es">Tu cabello hoy</span></div>
      <h2><span class="lang-en">Balanced scalp, <em style="font-style:italic;">thirsty strands</em>.</span><span class="lang-es">Cuero equilibrado, <em style="font-style:italic;">puntas sedientas</em>.</span></h2>
      <p style="font-size:13px; color:var(--muted); margin:6px 0 0;"><span class="lang-en">6 dimensions · 24 April · Web scan</span><span class="lang-es">6 factores · 24 abril · Web</span></p>
    </div>
    <button class="result__close" style="margin-left:auto;" aria-label="Close">×</button>
  </div>
  <div class="result__body">
    <div>
      <h3><span class="lang-en">6-point hair score</span><span class="lang-es">Puntuación en 6 puntos</span></h3>
      <div class="score-grid"></div>
    </div>
    <div>
      <h3><span class="lang-en">Your MiiN hair routine · 4 steps</span><span class="lang-es">Tu rutina capilar · 4 pasos</span></h3>
      <p style="font-size:13px; color:var(--ink-soft); margin:-4px 0 16px; max-width:640px;">
        <span class="lang-en">Matched to your <strong>moisture</strong> and <strong>scalp</strong> scores.</span>
        <span class="lang-es">Elegidos por tu <strong>hidratación</strong> y <strong>cuero cabelludo</strong>.</span>
      </p>
      <div class="routine"></div>
    </div>
  </div>
  <div class="result__actions">
    <button id="hair-save" class="btn btn--outline"><span class="lang-en">Save to Beauty ID</span><span class="lang-es">Guardar en Beauty ID</span></button>
    <button id="hair-shop" class="btn btn--primary"><span class="lang-en">Shop my routine · €80.96</span><span class="lang-es">Comprar · €80,96</span></button>
  </div>
</div>

<div id="vto-flow" class="flow">
  <div class="flow__header">
    <button class="flow__back" aria-label="Back">←</button>
    <div class="flow__title">
      <small>MiiN</small>
      <div class="flow__title-main">Laka · Fruity Glam Tint · Apple Crush</div>
    </div>
    <button class="flow__help" aria-label="Help">?</button>
  </div>
  <div class="stage">
    <video id="vto-video" autoplay muted playsinline style="display:none"></video>
    <canvas id="vto-canvas"></canvas>
    <div class="stage__placeholder">
      <h3><span class="lang-en">Allow camera to try live</span><span class="lang-es">Permite la cámara</span></h3>
      <p><span class="lang-en">We'll overlay the shade in real time. Your camera stays on your device.</span><span class="lang-es">Superponemos el tono en tiempo real.</span></p>
      <button class="btn btn--rose" onclick="navigator.mediaDevices.getUserMedia({video:true}).then(s=>{s.getTracks().forEach(t=>t.stop());location.reload()})"><span class="lang-en">Enable camera</span><span class="lang-es">Activar cámara</span></button>
    </div>
    <div class="tool-rail">
      <button title="Compare">⬌</button>
      <button title="Flip">↻</button>
      <button title="Layers">≡<span class="badge">4</span></button>
      <button title="Adjust">⟟</button>
      <button title="Add">+</button>
    </div>
  </div>
  <div class="shutter-row" style="--sheet-h: 270px;">
    <button class="soft-btn" id="vto-bag">⊕ <span class="lang-en">Bag</span><span class="lang-es">Bolsa</span></button>
    <button class="shutter" aria-label="Snapshot"></button>
    <button class="soft-btn" id="vto-save">♡ <span class="lang-en">Save shade</span><span class="lang-es">Guardar</span></button>
  </div>
  <div class="sheet">
    <div class="sheet__tabs">
      <button class="sheet__tab active" data-tab="shades"><span class="lang-en">Shades</span><span class="lang-es">Tonos</span></button>
      <button class="sheet__tab" data-tab="finish"><span class="lang-en">Finish</span><span class="lang-es">Acabado</span></button>
      <button class="sheet__tab" data-tab="others"><span class="lang-en">Other lip products</span><span class="lang-es">Otros labiales</span></button>
    </div>
    <div id="vto-panel-shades" class="sheet__panel active">
      <div class="shade-rail" id="vto-shades"></div>
    </div>
    <div id="vto-panel-finish" class="sheet__panel">
      <div class="finish-row" id="vto-finishes"></div>
      <div style="font-size:11px; letter-spacing:0.08em; text-transform:uppercase; color:var(--muted); margin-bottom:8px;"><span class="lang-en">Matching MiiN picks</span><span class="lang-es">MiiN picks</span></div>
    </div>
    <div id="vto-panel-others" class="sheet__panel">
      <div class="other-list" id="vto-others"></div>
    </div>
  </div>
</div>
`;
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  while (wrapper.firstChild) document.body.appendChild(wrapper.firstChild);
})();
