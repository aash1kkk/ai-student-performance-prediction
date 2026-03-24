/* EduAI — Pure Canvas Chart Library (ES Module) */

const PALETTE = ['#6366f1','#8b5cf6','#06b6d4','#10b981','#f59e0b','#ef4444','#ec4899','#14b8a6'];

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `${r},${g},${b}`;
}

function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width  = rect.width  * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return { ctx, w: rect.width, h: rect.height };
}

function niceStep(range) {
  if (range <= 10) return 2;
  if (range <= 20) return 5;
  if (range <= 50) return 10;
  if (range <= 100) return 20;
  return 25;
}

export function drawBar(canvas, labels, datasets, opts = {}) {
  if (!canvas) return;
  canvas.style.height = opts.height || '260px';
  const { ctx, w, h } = setupCanvas(canvas);
  const pad = { top:24, right:20, bottom:48, left:44 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top  - pad.bottom;
  const allVals = datasets.flatMap(d => d.data);
  const maxVal  = Math.max(...allVals, 1);
  const yStep   = niceStep(maxVal);
  const yMax    = Math.ceil(maxVal / yStep) * yStep;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
  for (let v = 0; v <= yMax; v += yStep) {
    const y = pad.top + chartH - (v / yMax) * chartH;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + chartW, y); ctx.stroke();
    ctx.fillStyle = 'rgba(148,163,184,0.7)'; ctx.font = '10px Inter'; ctx.textAlign = 'right';
    ctx.fillText(v, pad.left - 6, y + 4);
  }
  const groupW   = chartW / labels.length;
  const barW     = Math.min(32, (groupW * 0.7) / datasets.length);
  const groupGap = (groupW - barW * datasets.length) / 2;
  datasets.forEach((ds, di) => {
    const color = ds.color || PALETTE[di % PALETTE.length];
    ds.data.forEach((val, i) => {
      const x = pad.left + i * groupW + groupGap + di * barW;
      const barH = (val / yMax) * chartH;
      const y    = pad.top + chartH - barH;
      const grad = ctx.createLinearGradient(0, y, 0, y + barH);
      grad.addColorStop(0, color);
      grad.addColorStop(1, `rgba(${hexToRgb(color)},0.3)`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barW - 2, barH, [4,4,0,0]);
      ctx.fill();
      if (opts.showValues !== false && barH > 16) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.font = '9px Inter'; ctx.textAlign = 'center';
        ctx.fillText(Math.round(val), x + (barW-2)/2, y - 4);
      }
    });
  });
  ctx.fillStyle = 'rgba(148,163,184,0.9)'; ctx.font = '10px Inter'; ctx.textAlign = 'center';
  labels.forEach((lbl, i) => {
    const x = pad.left + i * groupW + groupW / 2;
    const shortLabel = lbl.length > 8 ? lbl.slice(0,7)+'…' : lbl;
    ctx.fillText(shortLabel, x, pad.top + chartH + 16);
  });
}

export function drawLine(canvas, labels, datasets, opts = {}) {
  if (!canvas) return;
  canvas.style.height = opts.height || '240px';
  const { ctx, w, h } = setupCanvas(canvas);
  const pad = { top:24, right:20, bottom:48, left:44 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top  - pad.bottom;
  const allVals = datasets.flatMap(d => d.data);
  const rawMin  = Math.min(...allVals);
  const yMin    = Math.max(0, rawMin - 10);
  const maxVal  = Math.max(...allVals, 1);
  const yStep   = niceStep(maxVal - yMin);
  const yMax    = Math.ceil(maxVal / yStep) * yStep;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i++) {
    const val = yMin + (i/5)*(yMax-yMin);
    const y   = pad.top + chartH - ((val-yMin)/(yMax-yMin))*chartH;
    ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left+chartW, y); ctx.stroke();
    ctx.fillStyle = 'rgba(148,163,184,0.7)'; ctx.font = '10px Inter'; ctx.textAlign = 'right';
    ctx.fillText(Math.round(val), pad.left-6, y+4);
  }
  datasets.forEach((ds, di) => {
    const color  = ds.color || PALETTE[di % PALETTE.length];
    const points = ds.data.map((val,i) => ({
      x: pad.left + (i/(labels.length-1))*chartW,
      y: pad.top  + chartH - ((val-yMin)/(yMax-yMin))*chartH,
    }));
    ctx.beginPath();
    ctx.moveTo(points[0].x, pad.top+chartH);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length-1].x, pad.top+chartH);
    ctx.closePath();
    const areaGrad = ctx.createLinearGradient(0, pad.top, 0, pad.top+chartH);
    areaGrad.addColorStop(0, `rgba(${hexToRgb(color)},0.18)`);
    areaGrad.addColorStop(1, `rgba(${hexToRgb(color)},0)`);
    ctx.fillStyle = areaGrad; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const cp = { x:(points[i-1].x+points[i].x)/2, y:(points[i-1].y+points[i].y)/2 };
      ctx.quadraticCurveTo(points[i-1].x, points[i-1].y, cp.x, cp.y);
    }
    ctx.lineTo(points[points.length-1].x, points[points.length-1].y);
    ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();
    points.forEach(p => {
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI*2);
      ctx.fillStyle = color; ctx.fill();
      ctx.strokeStyle = '#0a0b1e'; ctx.lineWidth = 2; ctx.stroke();
    });
  });
  ctx.fillStyle = 'rgba(148,163,184,0.9)'; ctx.font = '10px Inter'; ctx.textAlign = 'center';
  labels.forEach((lbl,i) => {
    const x = pad.left + (i/(labels.length-1))*chartW;
    ctx.fillText(lbl, x, pad.top+chartH+16);
  });
}

export function drawDoughnut(canvas, labels, values, opts = {}) {
  if (!canvas) return;
  const size = opts.size || 160;
  canvas.style.width  = size + 'px';
  canvas.style.height = size + 'px';
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const cx = size/2, cy = size/2, r = size*0.42, ir = size*0.29;
  const total = values.reduce((a,b)=>a+b,0);
  let startAngle = -Math.PI/2;
  values.forEach((val,i) => {
    const slice = (val/total)*2*Math.PI;
    const color = (opts.colors && opts.colors[i]) || PALETTE[i%PALETTE.length];
    ctx.shadowColor = color; ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, r,  startAngle, startAngle+slice);
    ctx.arc(cx, cy, ir, startAngle+slice, startAngle, true);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.shadowBlur = 0;
    startAngle += slice;
  });
  ctx.beginPath(); ctx.arc(cx, cy, ir-2, 0, Math.PI*2);
  ctx.fillStyle = '#0a0b1e'; ctx.fill();
}

export function drawAttendanceRing(canvas, percent, opts = {}) {
  if (!canvas) return;
  const size = opts.size || 140;
  canvas.style.width  = size + 'px';
  canvas.style.height = size + 'px';
  const dpr = window.devicePixelRatio || 1;
  canvas.width  = size * dpr;
  canvas.height = size * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const cx = size/2, cy = size/2, r = size*0.41, lw = size*0.1;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = lw; ctx.stroke();
  const color = percent >= 75 ? '#10b981' : percent >= 60 ? '#f59e0b' : '#ef4444';
  const startA = -Math.PI/2;
  const endA   = startA + (percent/100)*2*Math.PI;
  ctx.shadowColor = color; ctx.shadowBlur = 12;
  ctx.beginPath(); ctx.arc(cx, cy, r, startA, endA);
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
  ctx.shadowBlur = 0;
}

export function drawSparkline(canvas, data, color) {
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const w = canvas.offsetWidth, h = canvas.offsetHeight;
  canvas.width  = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const minV = Math.min(...data), maxV = Math.max(...data);
  const range = Math.max(maxV - minV, 1);
  const pts = data.map((v,i) => ({
    x: 2 + (i/(data.length-1))*(w-4),
    y: 2 + (1-(v-minV)/range)*(h-4),
  }));
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
  ctx.strokeStyle = color || '#6366f1'; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
}

export { PALETTE };
