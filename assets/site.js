/* First Dial. Small, dependency-free enhancements. No storage, no network calls. */
(function () {
  var root = document.documentElement;
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  // Theme toggle (not stored anywhere)
  var tb = document.getElementById('theme');
  if (tb) tb.addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') === 'dark';
    if (dark) root.removeAttribute('data-theme'); else root.setAttribute('data-theme', 'dark');
    tb.setAttribute('aria-pressed', String(!dark));
  });

  // Explainer video: plays only while on screen, never for reduced motion
  var vid = document.getElementById('explainer');
  if (vid && !calm && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
        else vid.pause();
      });
    }, { threshold: 0.5 }).observe(vid);
  }

  // Reveal on scroll
  var items = [].slice.call(document.querySelectorAll('.reveal'));
  if (calm || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Count-up for the specification numbers
  var nums = [].slice.call(document.querySelectorAll('[data-count]'));
  if (!calm && nums.length && 'IntersectionObserver' in window) {
    var no = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        no.unobserve(e.target);
        var end = +e.target.getAttribute('data-count'), t0 = null;
        (function step(t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 900);
          e.target.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        })(performance.now());
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { n.textContent = '0'; no.observe(n); });
  }

  // Hero card: the account passes its tests one by one
  var build = document.getElementById('build');
  if (build) {
    var steps = [].slice.call(build.querySelectorAll('.row.step')), why = build.querySelector('.why'), score = document.getElementById('score');
    if (calm) { steps.forEach(function (s) { s.classList.add('on'); }); if (why) why.classList.add('on'); score.textContent = '5'; build.classList.add('done'); }
    else {
      score.textContent = '1';
      steps.forEach(function (s, i) {
        setTimeout(function () {
          s.classList.add('on'); score.textContent = String(i + 2);
          if (i === steps.length - 1) { build.classList.add('done'); if (why) setTimeout(function () { why.classList.add('on'); }, 500); }
        }, 700 + i * 650);
      });
    }
  }

  // Tabs for the five tests, advancing on their own until someone takes over
  var tabs = document.getElementById('tabs');
  if (tabs) {
    var btns = [].slice.call(tabs.querySelectorAll('[role=tab]')), card = tabs.querySelector('.stage-card'), panel = document.getElementById('tp');
    var cur = 0, timer = null, seen = false;
    var pick = function (i, focus) {
      cur = (i + btns.length) % btns.length;
      btns.forEach(function (b, j) { b.setAttribute('aria-selected', String(j === cur)); b.tabIndex = j === cur ? 0 : -1; });
      card.setAttribute('data-active', String(cur + 1));
      panel.setAttribute('aria-labelledby', btns[cur].id);
      if (focus) btns[cur].focus();
    };
    var stop = function () { clearInterval(timer); timer = null; tabs.classList.remove('auto'); };
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { stop(); pick(i); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); stop(); pick(cur + 1, true); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); stop(); pick(cur - 1, true); }
      });
    });
    if (!calm && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        if (es[0].isIntersecting && !seen) {
          seen = true; tabs.classList.add('auto');
          timer = setInterval(function () { pick(cur + 1); }, 3200);
        }
      }, { threshold: 0.4 }).observe(tabs);
      tabs.addEventListener('pointerenter', stop);
    }
  }

  // Signal field behind the hero: a grid of accounts, a few of which light up
  var cv = document.getElementById('field');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W, H, dpr, pts = [], pulses = [], gap = 34, raf;
    var col = function (n) { return getComputedStyle(root).getPropertyValue(n).trim(); };
    var size = function () {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pts = [];
      for (var y = gap / 2; y < H; y += gap) for (var x = gap / 2; x < W; x += gap) pts.push([x, y]);
    };
    var draw = function (t) {
      ctx.clearRect(0, 0, W, H);
      var dot = col('--text'), sig = col('--signal');
      ctx.fillStyle = dot; ctx.globalAlpha = 0.09;
      for (var i = 0; i < pts.length; i++) { ctx.beginPath(); ctx.arc(pts[i][0], pts[i][1], 1.2, 0, 6.3); ctx.fill(); }
      for (var j = pulses.length - 1; j >= 0; j--) {
        var p = pulses[j], a = (t - p.t) / 2600;
        if (a > 1) { pulses.splice(j, 1); continue; }
        ctx.globalAlpha = (1 - a) * 0.9; ctx.fillStyle = sig;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, 6.3); ctx.fill();
        ctx.globalAlpha = (1 - a) * 0.35; ctx.strokeStyle = sig; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, 4 + a * 26, 0, 6.3); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    var spawn = function (t) { var q = pts[(Math.random() * pts.length) | 0]; if (q) pulses.push({ x: q[0], y: q[1], t: t }); };
    var last = 0;
    var loop = function (t) { if (t - last > 420) { spawn(t); last = t; } draw(t); raf = requestAnimationFrame(loop); };
    size();
    window.addEventListener('resize', function () { size(); if (calm) still(); });
    var still = function () { pulses = []; for (var k = 0; k < 9; k++) { spawn(0); pulses[k].t = -700 - k * 120; } draw(0); };
    if (calm) still(); else raf = requestAnimationFrame(loop);
    document.addEventListener('visibilitychange', function () {
      if (calm) return;
      if (document.hidden) cancelAnimationFrame(raf); else raf = requestAnimationFrame(loop);
    });
  }
})();

/* Sample request form. With a Web3Forms access key it sends straight to our inbox; without one, or if sending fails,
   it writes the answers into an email in the visitor's own email app. */
(function () {
  var KEY = '1db6ab9e-0094-4ff6-892d-78953c690be8';
  var f = document.getElementById('brief'); if (!f) return;
  var err = document.getElementById('brief-err'), ok = document.getElementById('brief-ok'), how = document.getElementById('brief-how');
  var btn = f.querySelector('button[type=submit]');
  var rows = [['name', 'Name'], ['email', 'Work email'], ['agency', 'Agency'], ['sells', 'What the client sells'], ['profile', 'Who they sell to'], ['titles', 'Job titles to call'], ['signals', 'Signals in mind'], ['exclude', 'Leave out'], ['phone', 'Phone'], ['notes', 'Anything else']];
  if (KEY && how) how.textContent = 'Press send and your request reaches us straight away.';
  var viaEmailApp = function (subject, lines) {
    window.location.href = 'mailto:contact@firstdial.co.uk?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  };
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    f.classList.add('tried');
    if (!f.checkValidity()) { err.textContent = 'Please fill in the six boxes above the optional section.'; err.hidden = false; var bad = f.querySelector(':invalid'); if (bad) bad.focus(); return; }
    err.hidden = true;
    var subject = 'Sample request: ' + f.elements.agency.value.trim();
    var lines = ['Request for 3 sample RQLs', ''], data = { access_key: KEY, subject: subject, botcheck: f.elements.botcheck.checked };
    rows.forEach(function (r) { var v = (f.elements[r[0]].value || '').trim(); if (v) { lines.push(r[1] + ': ' + v); data[r[1]] = v; } });
    data.email = f.elements.email.value.trim();
    if (!KEY) { viaEmailApp(subject, lines); return; }
    btn.disabled = true; btn.textContent = 'Sending';
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (r.status !== 200) throw new Error('not sent'); f.reset(); f.classList.remove('tried'); ok.hidden = false; btn.textContent = 'Sent'; })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Send my request';
        err.textContent = 'That did not send. We have opened it in your email app instead, or you can write to contact@firstdial.co.uk.'; err.hidden = false;
        viaEmailApp(subject, lines);
      });
  });
})();
