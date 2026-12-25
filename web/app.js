const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const D = DATA;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. NAVBAR & MOBILE MENU */
const navbar = $('#navbar');
const navToggle = $('#nav-toggle');
const navLinks = $('#nav-links');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
  if (!reducedMotion) {
    const heroImg = $('.hero-img');
    if (heroImg && window.scrollY < window.innerHeight * 1.2) {
      heroImg.style.transform = `scale(1.04) translateY(${window.scrollY * 0.14}px)`;
    }
  }
}, { passive: true });

navToggle.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', open);
});

$$('.nav-link').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    navToggle.setAttribute('aria-expanded', 'false');
  });
});

/* Active section indicator */
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      const id = entry.target.id;
      $$('.nav-link').forEach((a) => {
        a.classList.toggle('active', a.dataset.section === id);
      });
    }
  });
}, { rootMargin: '-40% 0px -50% 0px' });

$$('section[id]').forEach((sec) => sectionObserver.observe(sec));

/* 2. SCROLL REVEAL */
if (!reducedMotion) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach((el) => revealObserver.observe(el));
} else {
  $$('.reveal').forEach((el) => el.classList.add('visible'));
}

/* 3. WEBGL ANIMATED OCEAN (SAMUDRA PASIFIK) & ATMOSPHERIC PARTICLES */
(function initSea() {
  const sea = $('#sea');
  if (!sea) return;
  const gl = sea.getContext('webgl');
  if (!gl) return;
  const pr = gl.createProgram();
  const sh = (t, src) => {
    const o = gl.createShader(t);
    gl.shaderSource(o, src);
    gl.compileShader(o);
    gl.attachShader(pr, o);
  };
  sh(35633, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}');
  sh(35632, `precision mediump float;uniform vec2 r;uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.1)*.3+n(p*4.3)*.15;}
void main(){vec2 u=gl_FragCoord.xy/r.y;float y=gl_FragCoord.y/r.y;
float s=y+(fb(u*3.)-.5)*.12+sin(t*.7)*.015;
vec3 c=mix(vec3(.02,.24,.27),vec3(.22,.72,.68),smoothstep(0.,.55,s));
c=mix(c,vec3(.02,.2,.22),smoothstep(.55,.75,fb(u*5.))*(1.-smoothstep(.15,.4,y)));
c+=(fb(u*14.+t*.3)-.5)*.1;
c=mix(c,vec3(.86,.8,.69)+(n(u*90.)-.5)*.08,smoothstep(.62,.66,s));
for(float k=0.;k<3.;k++){float e=.62-fract(t*.06+k/3.)*.3;float w=1.-smoothstep(0.,.035,abs(s-e));c=mix(c,vec3(.97),w*smoothstep(.25,.7,fb(u*25.+k*7.))*.95);}
float g=smoothstep(.8,.84,y+(fb(u*7.)-.5)*.16);
c=mix(c,mix(vec3(.04,.18,.1),vec3(.2,.42,.2),fb(u*30.)),g);
gl_FragColor=vec4(c,1);}`);
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.bindBuffer(34962, gl.createBuffer());
  gl.bufferData(34962, new Float32Array([-1, -1, 3, -1, -1, 3]), 35044);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, 5126, false, 0, 0);
  const R = gl.getUniformLocation(pr, 'r');
  const T = gl.getUniformLocation(pr, 't');
  (function loop(ms) {
    const w = sea.clientWidth;
    const h = sea.clientHeight;
    if (sea.width !== w || sea.height !== h) {
      sea.width = w;
      sea.height = h;
      gl.viewport(0, 0, w, h);
    }
    gl.uniform2f(R, w, h);
    gl.uniform1f(T, reducedMotion ? 3 : ms / 1000);
    gl.drawArrays(4, 0, 3);
    requestAnimationFrame(loop);
  })(0);
})();

(function initAtmo() {
  const cv = $('#atmo-canvas');
  if (!cv || reducedMotion) return;
  const ctx = cv.getContext('2d');
  let w, h;
  const pts = Array.from({ length: 38 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1 + Math.random() * 2.2,
    vx: 0.00008 + Math.random() * 0.00018,
    vy: -0.00004 + Math.random() * 0.00008,
    a: 0.15 + Math.random() * 0.35
  }));

  function resize() {
    w = cv.width = cv.clientWidth;
    h = cv.height = cv.clientHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const p of pts) {
      p.x = (p.x + p.vx) % 1;
      p.y = (p.y + p.vy + 1) % 1;
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(125, 211, 252, ${p.a})`;
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

/* 4. GENERIC HIGH-DPI INTERACTIVE CHART ENGINE */
function drawChart(canvas, cfg) {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  if (!w || !h) return;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  const pad = cfg.compact ? { l: 10, r: 10, t: 12, b: 12 } : { l: 52, r: 18, t: 18, b: 30 };
  const allVals = cfg.series.flatMap((s) => s.data.filter((v) => v !== null && !Number.isNaN(v)));
  let min = Math.min(...allVals);
  let max = Math.max(...allVals);
  if (cfg.zeroLine) {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }
  const span = max - min || 1;
  const lo = min - span * 0.06;
  const hi = max + span * 0.06;

  const plotW = w - pad.l - pad.r;
  const plotH = h - pad.t - pad.b;
  const xPos = (i, len) => pad.l + (i / Math.max(1, len - 1)) * plotW;
  const yPos = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * plotH;

  const dark = cfg.dark !== false;
  const gridCol = dark ? 'rgba(255,255,255,0.08)' : 'rgba(6,24,38,0.08)';
  const textCol = dark ? 'rgba(226,232,240,0.7)' : 'rgba(51,65,85,0.8)';

  if (!cfg.compact) {
    ctx.font = '500 11px "Space Grotesk", sans-serif';
    ctx.fillStyle = textCol;
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;

    for (let k = 0; k <= 4; k++) {
      const val = lo + ((hi - lo) * k) / 4;
      const y = yPos(val);
      ctx.beginPath();
      ctx.moveTo(pad.l, y);
      ctx.lineTo(w - pad.r, y);
      ctx.stroke();
      ctx.textAlign = 'right';
      ctx.fillText(val.toFixed(1), pad.l - 8, y + 4);
    }

    if (cfg.labels && cfg.labels.length > 1) {
      ctx.textAlign = 'left';
      ctx.fillText(cfg.labels[0], pad.l, h - 8);
      ctx.textAlign = 'center';
      ctx.fillText(cfg.labels[Math.floor(cfg.labels.length / 2)], pad.l + plotW / 2, h - 8);
      ctx.textAlign = 'right';
      ctx.fillText(cfg.labels[cfg.labels.length - 1], w - pad.r, h - 8);
    }
  }

  if (cfg.zeroLine) {
    const zy = yPos(0);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = dark ? 'rgba(255,255,255,0.28)' : 'rgba(6,24,38,0.25)';
    ctx.beginPath();
    ctx.moveTo(pad.l, zy);
    ctx.lineTo(w - pad.r, zy);
    ctx.stroke();
    ctx.restore();
  }

  cfg.series.forEach((s) => {
    ctx.beginPath();
    let started = false;
    s.data.forEach((v, i) => {
      if (v === null || Number.isNaN(v)) return;
      const x = xPos(i + (s.offset || 0), cfg.totalLen || s.data.length);
      const y = yPos(v);
      if (!started) {
        ctx.moveTo(x, y);
        started = true;
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.strokeStyle = s.color;
    ctx.lineWidth = s.width || 2;
    ctx.stroke();
  });

  if (cfg.hoverIdx !== undefined && cfg.hoverIdx !== null) {
    const len = cfg.totalLen || cfg.series[0].data.length;
    const hx = xPos(cfg.hoverIdx, len);
    ctx.save();
    ctx.strokeStyle = dark ? 'rgba(45,212,191,0.55)' : 'rgba(14,165,233,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(hx, pad.t);
    ctx.lineTo(hx, h - pad.b);
    ctx.stroke();
    ctx.restore();
  }
}

function attachHover(canvas, cfg, readoutEl, formatter) {
  if (!canvas || !readoutEl) return;
  const len = cfg.totalLen || cfg.series[0].data.length;
  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const padL = 52;
    const padR = 18;
    const t = Math.max(0, Math.min(1, (e.clientX - rect.left - padL) / (rect.width - padL - padR)));
    const idx = Math.round(t * (len - 1));
    cfg.hoverIdx = idx;
    drawChart(canvas, cfg);
    readoutEl.textContent = formatter(idx);
  });
  canvas.addEventListener('pointerleave', () => {
    cfg.hoverIdx = null;
    drawChart(canvas, cfg);
  });
}

/* 5. HERO CAROUSEL */
const slides = [
  {
    tag: '01 / RESEARCH',
    title: 'Mauna Loa Research',
    desc: 'Rekaman atmosfer paling konsisten di dunia sejak 1958 pada ketinggian 3.397 mdpl.',
    href: '#overview',
    chart: { compact: true, dark: true, series: [{ data: D.co2.slice(0, 180), color: '#38bdf8', width: 2 }] }
  },
  {
    tag: '02 / LONG-TERM TREND',
    title: 'Atmospheric CO₂ Trend',
    desc: 'Kenaikan konsisten dari 313,21 ppm (1958) hingga 407,65 ppm (2016) dengan laju ~1,6 ppm/tahun.',
    href: '#trend',
    chart: { compact: true, dark: true, totalLen: D.co2.length, series: [{ data: D.co2, color: '#38bdf8', width: 1.5 }, { data: D.trend, color: '#ffffff', width: 2.5, offset: 6 }] }
  },
  {
    tag: '03 / SEASONAL CYCLE',
    title: 'Seasonal Variation',
    desc: 'Fluktuasi tahunan sebesar 6,4 ppm: puncak pada Mei dan titik terendah pada Oktober.',
    href: '#seasonality',
    chart: { compact: true, dark: true, zeroLine: true, series: [{ data: D.season, color: '#2dd4bf', width: 2.5 }] }
  },
  {
    tag: '04 / STATIONARITY',
    title: 'Time Series Decomposition',
    desc: 'Transformasi differencing lag 1 & 12 mengubah deret waktu menjadi stasioner (ADF p < 0,001).',
    href: '#stationarity',
    chart: { compact: true, dark: true, zeroLine: true, series: [{ data: D.diff, color: '#10b981', width: 1.5 }] }
  }
];

let slideIdx = 0;
let slideTimer;

function renderSlide(idx) {
  slideIdx = (idx + slides.length) % slides.length;
  const s = slides[slideIdx];
  $('#carousel-tag').textContent = s.tag;
  $('#carousel-title').textContent = s.title;
  $('#carousel-desc').textContent = s.desc;
  $('#carousel-link').setAttribute('href', s.href);
  $$('#carousel-dots .dot').forEach((d, i) => d.classList.toggle('active', i === slideIdx));
  drawChart($('#carousel-mini-chart'), s.chart);
}

function resetSlideTimer() {
  clearInterval(slideTimer);
  slideTimer = setInterval(() => renderSlide(slideIdx + 1), 5000);
}

$('#carousel-prev').addEventListener('click', () => { renderSlide(slideIdx - 1); resetSlideTimer(); });
$('#carousel-next').addEventListener('click', () => { renderSlide(slideIdx + 1); resetSlideTimer(); });
$$('#carousel-dots .dot').forEach((d) => {
  d.addEventListener('click', () => { renderSlide(Number(d.dataset.slide)); resetSlideTimer(); });
});

/* 6. COMPUTE ROLLING MEAN & STD (12-MONTH WINDOW) */
const rollingMean = [];
const rollingStd = [];
for (let i = 11; i < D.co2.length; i++) {
  const win = D.co2.slice(i - 11, i + 1);
  const mean = win.reduce((a, b) => a + b, 0) / 12;
  const variance = win.reduce((a, b) => a + (b - mean) ** 2, 0) / 12;
  rollingMean.push(Number(mean.toFixed(2)));
  rollingStd.push(Number(Math.sqrt(variance).toFixed(2)));
}

/* 7. INITIALIZE ALL ANALYSIS CHARTS */
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const trendCfg = {
  dark: true,
  totalLen: D.co2.length,
  labels: D.dates,
  series: [
    { data: D.co2, color: '#38bdf8', width: 1.6 },
    { data: D.trend, color: '#ffffff', width: 2.6, offset: 6 }
  ]
};

const decompTrendCfg = {
  dark: false,
  labels: D.dates.slice(6, -6),
  series: [{ data: D.trend, color: '#063f46', width: 2.4 }]
};

const decompSeasonCfg = {
  dark: false,
  zeroLine: true,
  labels: months,
  series: [{ data: D.season, color: '#0ea5e9', width: 2.6 }]
};

const decompResidCfg = {
  dark: false,
  zeroLine: true,
  labels: D.dates.slice(6, -6),
  series: [{ data: D.resid, color: '#14b8a6', width: 1.4 }]
};

const rollingCfg = {
  dark: true,
  labels: D.dates.slice(11),
  series: [
    { data: rollingMean, color: '#38bdf8', width: 2 },
    { data: rollingStd, color: '#2dd4bf', width: 2 }
  ]
};

const diffCfg = {
  dark: true,
  zeroLine: true,
  labels: D.dates.slice(13),
  series: [{ data: D.diff, color: '#10b981', width: 1.5 }]
};

function renderAllCharts() {
  renderSlide(slideIdx);
  drawChart($('#chart-trend'), trendCfg);
  drawChart($('#chart-decomp-trend'), decompTrendCfg);
  drawChart($('#chart-decomp-season'), decompSeasonCfg);
  drawChart($('#chart-decomp-resid'), decompResidCfg);
  drawChart($('#chart-rolling'), rollingCfg);
  drawChart($('#chart-diff'), diffCfg);
}

attachHover($('#chart-trend'), trendCfg, $('#trend-readout'), (i) => {
  const tVal = i >= 6 && i - 6 < D.trend.length ? ` | Tren: ${D.trend[i - 6]} ppm` : '';
  return `${D.dates[i]} — CO₂: ${D.co2[i]} ppm${tVal}`;
});

attachHover($('#chart-decomp-trend'), decompTrendCfg, $('#decomp-trend-readout'), (i) =>
  `${D.dates[i + 6]} — Trend: ${D.trend[i]} ppm`
);

attachHover($('#chart-decomp-season'), decompSeasonCfg, $('#decomp-season-readout'), (i) =>
  `${months[i]} — Efek Musiman: ${D.season[i] > 0 ? '+' : ''}${D.season[i]} ppm`
);

attachHover($('#chart-decomp-resid'), decompResidCfg, $('#decomp-resid-readout'), (i) =>
  `${D.dates[i + 6]} — Residual: ${D.resid[i]} ppm`
);

attachHover($('#chart-rolling'), rollingCfg, $('#rolling-readout'), (i) =>
  `${D.dates[i + 11]} — Rolling Mean: ${rollingMean[i]} ppm | Std: ${rollingStd[i]} ppm`
);

attachHover($('#chart-diff'), diffCfg, $('#diff-readout'), (i) =>
  `${D.dates[i + 13]} — Differenced: ${D.diff[i]} ppm`
);

window.addEventListener('resize', renderAllCharts);
renderAllCharts();
resetSlideTimer();
