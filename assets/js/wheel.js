/* GreenBiome — Vòng quay may mắn (canvas), 3 lượt/ngày, lưu localStorage */
(function () {
  'use strict';

  var PRIZES = [
    { label: 'Voucher 10K', color: '#003c2d', text: '#a4f403', code: 'GB10K', emoji: '🎟️', w: 22 },
    { label: 'Freeship', color: '#a4f403', text: '#003c2d', code: 'FREESHIP', emoji: '🚚', w: 18 },
    { label: 'Voucher 20K', color: '#035542', text: '#ffffff', code: 'GB20K', emoji: '🎟️', w: 14 },
    { label: 'Chúc may mắn lần sau', color: '#e4e2e1', text: '#1b1c1c', code: null, emoji: '🍀', w: 20 },
    { label: 'Voucher 50K', color: '#003c2d', text: '#a4f403', code: 'GB50K', emoji: '💸', w: 6 },
    { label: 'Tặng 100 điểm', color: '#f2e3a3', text: '#003c2d', code: 'P100', emoji: '⭐', w: 12 },
    { label: 'Giảm 15%', color: '#035542', text: '#ffffff', code: 'SALE15', emoji: '🏷️', w: 6 },
    { label: '1 chai Biome-V', color: '#2b7bb9', text: '#ffffff', code: 'FREEBIO', emoji: '🥤', w: 2 }
  ];

  var SPINS_PER_DAY = 3;
  var KEY = 'gb_wheel';

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function loadState() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (!s || s.day !== todayStr()) return { day: todayStr(), used: 0, won: [] };
      return s;
    } catch (e) { return { day: todayStr(), used: 0, won: [] }; }
  }
  function saveState(s) { localStorage.setItem(KEY, JSON.stringify(s)); }

  var canvas = document.getElementById('wheelCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var SIZE = 460;
  canvas.width = SIZE; canvas.height = SIZE;
  var R = SIZE / 2;
  var n = PRIZES.length;
  var seg = (Math.PI * 2) / n;
  var rotation = -Math.PI / 2; // pointer at top
  var spinning = false;

  function draw() {
    ctx.clearRect(0, 0, SIZE, SIZE);
    for (var i = 0; i < n; i++) {
      var start = rotation + i * seg;
      var end = start + seg;
      ctx.beginPath();
      ctx.moveTo(R, R);
      ctx.arc(R, R, R - 6, start, end);
      ctx.closePath();
      ctx.fillStyle = PRIZES[i].color;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      // label
      ctx.save();
      ctx.translate(R, R);
      ctx.rotate(start + seg / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = PRIZES[i].text;
      ctx.font = '700 15px "Work Sans", sans-serif';
      var words = PRIZES[i].label.split(' ');
      var lines = [];
      var cur = '';
      words.forEach(function (w) {
        if ((cur + ' ' + w).trim().length > 12) { lines.push(cur.trim()); cur = w; }
        else cur += ' ' + w;
      });
      if (cur.trim()) lines.push(cur.trim());
      var startY = -((lines.length - 1) * 8);
      ctx.font = '22px serif';
      ctx.fillText(PRIZES[i].emoji, R - 22, startY - 16);
      ctx.font = '700 14px "Work Sans", sans-serif';
      lines.forEach(function (ln, k) { ctx.fillText(ln, R - 22, startY + k * 16); });
      ctx.restore();
    }
    // outer ring
    ctx.beginPath();
    ctx.arc(R, R, R - 6, 0, Math.PI * 2);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#003c2d';
    ctx.stroke();
  }

  function pickWeighted() {
    var total = PRIZES.reduce(function (s, p) { return s + p.w; }, 0);
    var r = Math.random() * total;
    for (var i = 0; i < n; i++) { r -= PRIZES[i].w; if (r <= 0) return i; }
    return n - 1;
  }

  var hub = document.getElementById('wheelSpin');
  var meta = document.getElementById('spinMeta');

  function refreshMeta() {
    var s = loadState();
    var left = SPINS_PER_DAY - s.used;
    if (meta) meta.innerHTML = 'Lượt quay còn lại hôm nay: <b style="color:#003c2d">' + left + '/' + SPINS_PER_DAY + '</b>';
    if (hub) hub.disabled = left <= 0;
    if (hub && left <= 0) hub.textContent = 'Hết lượt';
  }

  function spin() {
    if (spinning) return;
    var s = loadState();
    if (s.used >= SPINS_PER_DAY) return;
    spinning = true;
    hub.disabled = true;

    var idx = pickWeighted();
    // angle so that segment center lands under top pointer (-PI/2)
    var targetCenter = idx * seg + seg / 2;
    var spins = 5 + Math.floor(Math.random() * 3);
    var finalRot = (-Math.PI / 2) - targetCenter + spins * Math.PI * 2;
    var startRot = rotation % (Math.PI * 2);
    var t0 = null;
    var dur = 4200;

    function ease(x) { return 1 - Math.pow(1 - x, 3); }
    function frame(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      rotation = startRot + (finalRot - startRot) * ease(p);
      draw();
      if (p < 1) requestAnimationFrame(frame);
      else {
        spinning = false;
        s.used++;
        if (PRIZES[idx].code) s.won.push({ label: PRIZES[idx].label, code: PRIZES[idx].code });
        saveState(s);
        refreshMeta();
        showResult(PRIZES[idx]);
      }
    }
    requestAnimationFrame(frame);
  }

  function showResult(prize) {
    var mask = document.getElementById('resultMask');
    var body = document.getElementById('resultBody');
    var win = !!prize.code;
    body.innerHTML =
      '<div class="big">' + prize.emoji + '</div>' +
      '<h3>' + (win ? 'Chúc mừng!' : 'Ồ, tiếc quá!') + '</h3>' +
      '<p class="muted">' + (win ? 'Bạn đã trúng' : 'Chúc bạn may mắn hơn ở lượt sau') + '</p>' +
      '<p style="font-weight:900;font-size:22px;color:#003c2d;margin-top:6px">' + prize.label + '</p>' +
      (win ? '<div class="code">' + prize.code + '</div><p class="muted" style="font-size:13px">Nhập mã này khi thanh toán để nhận ưu đãi.</p>' : '') +
      '<button class="btn neon" id="resultClose" style="margin-top:22px;width:100%;justify-content:center">' + (win ? 'Tuyệt vời!' : 'Quay tiếp') + '</button>';
    mask.classList.add('show');
    document.getElementById('resultClose').addEventListener('click', function () {
      mask.classList.remove('show');
    });
    if (win && window.GB) window.GB.toast('🎉 Đã lưu mã ' + prize.code + ' vào tài khoản (demo)');
  }

  // render prize legend
  var legend = document.getElementById('prizeList');
  if (legend) {
    legend.innerHTML = PRIZES.map(function (p) {
      return '<div class="pz"><span class="sw" style="background:' + p.color + '"></span>' + p.emoji + ' ' + p.label + '</div>';
    }).join('');
  }

  hub.addEventListener('click', spin);
  document.getElementById('resultMask').addEventListener('click', function (e) {
    if (e.target.id === 'resultMask') e.currentTarget.classList.remove('show');
  });

  draw();
  refreshMeta();
})();
