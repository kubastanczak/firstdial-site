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
    }, { threshold: 0.05, rootMargin: '0px 0px 12% 0px' });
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
          if (build.picked) return;
          s.classList.add('on'); score.textContent = String(i + 2);
          if (i === steps.length - 1) { build.classList.add('done'); if (why) setTimeout(function () { why.classList.add('on'); }, 500); }
        }, 700 + i * 650);
      });
    }
  }

  // Hero card: three invented samples, swapped by the buttons above the card. Nothing plays on its own.
  var picks = build ? [].slice.call(build.querySelectorAll('.pick button')) : [];
  if (picks.length) {
    var src = function (a, b) { return '<span class="src">' + a + ' &middot; ' + b + '</span>'; };
    var samples = [null, {
      co: 'Example Logistics Ltd', sec: 'Logistics &middot; United Kingdom',
      trig: 'Appointed its first Chief Information Security Officer.' + src('Press release', '30 Nov 2026'),
      ev: 'Advert for two security analysts, which says the firm has &ldquo;no out-of-hours cover today&rdquo;.' + src('Careers page', '2 Dec 2026'),
      ppl: '<strong>Alex Sample</strong>, Chief Information Security Officer, then the Head of IT',
      open: 'I&rsquo;m calling because you&rsquo;ve just taken over security there and you&rsquo;re hiring analysts to build out-of-hours cover from nothing, and that cover is what we provide from the first day.',
      why: 'The signal was picked for this campaign, which sells round-the-clock security monitoring. The line joins what has changed for the prospect, a first security chief, to the gap their own advert admits. The prospect hears why you are calling them, and why now, before any pitch.'
    }, {
      co: 'Example Payments Ltd', sec: 'Payments &middot; United Kingdom',
      trig: 'Authorised by the Financial Conduct Authority as an electronic money institution.' + src('Regulator&rsquo;s register', '26 Nov 2026'),
      ev: 'Advert for compliance analysts to &ldquo;carry out manual customer checks&rdquo;.' + src('Job advert', '1 Dec 2026'),
      ppl: '<strong>Jo Sample</strong>, Head of Compliance, then the Chief Operating Officer',
      open: 'I&rsquo;m calling because you were authorised last week and the role you&rsquo;re advertising says customer checks are still done by hand, and automating those checks is what we do.',
      why: 'The signal was picked for this campaign, which sells software that automates customer identity and money-laundering checks. The line joins what has changed for the prospect, a new authorisation, to the manual work their own advert describes. The prospect hears why you are calling them, and why now, before any pitch.'
    }];
    var el = function (id) { return document.getElementById(id); };
    var keys = ['co', 'sec', 'trig', 'ev', 'ppl', 'open', 'why'];
    samples[0] = {}; keys.forEach(function (k) { samples[0][k] = el('s-' + k).innerHTML; });
    picks.forEach(function (b, n) {
      b.addEventListener('click', function () {
        build.picked = true;
        picks.forEach(function (o, m) { o.setAttribute('aria-pressed', m === n ? 'true' : 'false'); });
        keys.forEach(function (k) { el('s-' + k).innerHTML = samples[n][k]; });
        [].forEach.call(build.querySelectorAll('.step'), function (s) { s.classList.add('on'); });
        el('score').textContent = '5'; build.classList.add('done');
      });
    });
  }

  // Tabs for the five tests, advancing on their own until someone takes over
  var tabs = document.getElementById('tabs');
  if (tabs) {
    var btns = [].slice.call(tabs.querySelectorAll('[role=tab]')), card = tabs.querySelector('.stage-card'), panel = document.getElementById('tp');
    var cur = 0, timer = null;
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
      // Advance only while the tabs are on screen, and never again once someone has taken over.
      var taken = false, tio = new IntersectionObserver(function (es) {
        if (taken) return;
        if (es[0].isIntersecting && !timer) { tabs.classList.add('auto'); timer = setInterval(function () { pick(cur + 1); }, 3200); }
        else if (!es[0].isIntersecting && timer) stop();
      }, { threshold: 0.4 });
      tio.observe(tabs);
      var take = function () { taken = true; tio.disconnect(); stop(); };
      tabs.addEventListener('pointerenter', take);
      btns.forEach(function (b) { b.addEventListener('click', take); b.addEventListener('keydown', take); });
    }
  }

  // Signal field behind the hero: a grid of accounts, a few of which light up
  var cv = document.getElementById('field');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr, pts = [], pulses = [], gap = 34, raf = 0, seen = true, dotC, sigC;
    var bg = document.createElement('canvas'), bctx = bg.getContext('2d');
    var col = function (n) { return getComputedStyle(root).getPropertyValue(n).trim(); };
    // The dot grid never changes, so it is painted once and reused for every frame.
    var paint = function () {
      dotC = col('--text'); sigC = col('--signal');
      bctx.setTransform(dpr, 0, 0, dpr, 0, 0); bctx.clearRect(0, 0, W, H);
      bctx.fillStyle = dotC; bctx.globalAlpha = 0.09; bctx.beginPath();
      for (var i = 0; i < pts.length; i++) { bctx.moveTo(pts[i][0] + 1.2, pts[i][1]); bctx.arc(pts[i][0], pts[i][1], 1.2, 0, 6.3); }
      bctx.fill();
    };
    var size = function () {
      var w = cv.clientWidth, h = cv.clientHeight;
      if (w === W && Math.abs(h - H) < 120) return false;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      W = w; H = h; cv.width = bg.width = W * dpr; cv.height = bg.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pts = [];
      for (var y = gap / 2; y < H; y += gap) for (var x = gap / 2; x < W; x += gap) pts.push([x, y]);
      paint(); return true;
    };
    var draw = function (t) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = 1; ctx.drawImage(bg, 0, 0, W, H);
      for (var j = pulses.length - 1; j >= 0; j--) {
        var p = pulses[j], a = (t - p.t) / 4600;
        if (a > 1) { pulses.splice(j, 1); continue; }
        ctx.globalAlpha = (1 - a) * 0.5; ctx.fillStyle = sigC;
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, 6.3); ctx.fill();
        ctx.globalAlpha = (1 - a) * 0.18; ctx.strokeStyle = sigC; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(p.x, p.y, 4 + a * 16, 0, 6.3); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };
    var spawn = function (t) { var q = pts[(Math.random() * pts.length) | 0]; if (q) pulses.push({ x: q[0], y: q[1], t: t }); };
    // The canvas is drawn once and left alone. In calm mode it also shows a few fixed pulses.
    var still = function () { pulses = []; if (calm) for (var k = 0; k < 9; k++) { spawn(0); pulses[k].t = -1200 - k * 220; } draw(0); };
    size(); still();
    window.addEventListener('resize', function () { if (size()) still(); });
    if (tb) tb.addEventListener('click', function () { setTimeout(function () { paint(); still(); }, 30); });
    // Moving pulses are three small elements animated by the browser's compositor (transform and opacity only),
    // so nothing is redrawn on the main thread. Each one hops to a new dot when its cycle restarts.
    if (!calm) {
      var hero = cv.parentNode, dots = [];
      var hop = function (d) { var q = pts[(Math.random() * pts.length) | 0]; if (q) d.style.transform = 'translate(' + q[0] + 'px,' + q[1] + 'px)'; };
      for (var n = 0; n < 3; n++) {
        var d = document.createElement('i'); d.className = 'pulse'; d.setAttribute('aria-hidden', 'true');
        d.style.animationDelay = (n * 1.5) + 's'; hop(d);
        d.addEventListener('animationiteration', function () { hop(this); });
        hero.insertBefore(d, cv.nextSibling); dots.push(d);
      }
      var run = function (on) { hero.classList.toggle('paused', !on); };
      if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; run(seen && !document.hidden); }).observe(cv);
      document.addEventListener('visibilitychange', function () { run(seen && !document.hidden); });
    }
  }
})();

/* Sample request form. With a Web3Forms access key it sends straight to our inbox; without one, or if sending fails,
   it writes the answers into an email in the visitor's own email app. */
(function () {
  var KEY = '1db6ab9e-0094-4ff6-892d-78953c690be8';
  var f = document.getElementById('brief'); if (!f) return;
  var err = document.getElementById('brief-err'), ok = document.getElementById('brief-ok'), how = document.getElementById('brief-how');
  var btn = f.querySelector('button[type=submit]');
  var rows = [['name', 'Name'], ['email', 'Work email'], ['agency', 'Company'], ['sells', 'What is being sold'], ['profile', 'Who it is sold to'], ['titles', 'Job titles to call'], ['signals', 'Signals in mind'], ['fresh', 'Signal freshness'], ['exclude', 'Leave out'], ['phone', 'Phone'], ['notes', 'Anything else']];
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
    var tools = [].slice.call(f.querySelectorAll('input[name=tool]:checked')).map(function (c) { return c.value; }).join(', ');
    if (tools) { lines.push('Data tools: ' + tools); data['Data tools'] = tools; }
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
