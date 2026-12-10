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
        if (e.isIntersecting) { if (vid.dataset.done) return; var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
        else vid.pause();
      });
    }, { threshold: 0.5 }).observe(vid);
  }

  // Film chapters (progress per chapter, click to jump) and the 'with sound' pill
  var chap = document.getElementById('vchap'), vs = document.getElementById('vsound');
  if (vid && chap) {
    var cb = [].slice.call(chap.querySelectorAll('button')), ct = cb.map(function (b) { return +b.getAttribute('data-t'); });
    var paint = function () {
      var t = vid.currentTime, d = vid.duration || 42.3;
      cb.forEach(function (b, i) {
        var a = ct[i], z = i + 1 < ct.length ? ct[i + 1] : d;
        var p = t <= a ? 0 : t >= z ? 100 : (t - a) / (z - a) * 100;
        b.style.setProperty('--p', p.toFixed(1) + '%');
        b.classList.toggle('on', t >= a && t < z);
      });
    };
    vid.addEventListener('timeupdate', paint);
    cb.forEach(function (b, i) {
      b.addEventListener('click', function () {
        vid.currentTime = ct[i]; var p = vid.play(); if (p && p.catch) p.catch(function () {}); paint();
      });
    });
  }
  if (vid && vs) {
    var syncPill = function () { vs.hidden = !vid.muted || !!vid.dataset.done; };
    vid.addEventListener('volumechange', syncPill);
    syncPill();
    vs.addEventListener('click', function () {
      vid.currentTime = 0; vid.muted = false;
      var p = vid.play(); if (p && p.catch) p.catch(function () { vid.muted = true; vid.play(); });
    });
  }

  // Film end screen: play once, hold on the end card, offer the next step
  var vend = document.getElementById('vend'), vagain = document.getElementById('vagain');
  if (vid && vend) {
    // The film fades to cream from 44.45s: stop on the end card just before that
    var HOLD = 44.0;
    var finish = function () {
      vid.pause(); vid.dataset.done = '1'; vend.hidden = false; vid.removeAttribute('controls'); if (vs) vs.hidden = true;
    };
    var watch = function () {
      if (vid.paused || vid.dataset.done) return;
      if (vid.currentTime >= HOLD) { finish(); return; }
      requestAnimationFrame(watch);
    };
    vid.addEventListener('playing', function () { requestAnimationFrame(watch); });
    vid.addEventListener('ended', function () {
      try { vid.currentTime = HOLD; } catch (e) {}
      finish();
    });
    vid.addEventListener('play', function () {
      if (vid.dataset.done && vid.currentTime >= HOLD - 0.05) vid.currentTime = 0;
      delete vid.dataset.done; vend.hidden = true; vid.setAttribute('controls', '');
    });
    if (vagain) vagain.addEventListener('click', function () {
      vid.currentTime = 0; var p = vid.play(); if (p && p.catch) p.catch(function () {});
    });
  }

  // Hero 'Watch it' button: scroll to the film and play it from the start with sound
  [].forEach.call(document.querySelectorAll('[data-watch]'), function (a) {
    a.addEventListener('click', function (ev) {
      if (!vid) return;
      ev.preventDefault();
      document.getElementById('film').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
      vid.currentTime = 0; vid.muted = false;
      var p = vid.play(); if (p && p.catch) p.catch(function () { vid.muted = true; vid.play(); });
    });
  });

  // Game page: 'Back to ...' link that returns the visitor to where they were reading
  var backs = document.querySelectorAll('[data-back]');
  if (backs.length) {
    var ref = null;
    try { ref = document.referrer ? new URL(document.referrer) : null; } catch (e) {}
    var fromSite = ref && ref.origin === location.origin && ref.pathname !== location.pathname;
    if (!fromSite) {
      // Came straight in (e.g. from LinkedIn): the end button offers the rest of the site instead
      [].forEach.call(document.querySelectorAll('[data-fallback]'), function (a) { a.firstChild.textContent = ''; a.querySelector('span').textContent = 'See how it works'; });
    }
    if (fromSite) {
      var names = { '/': 'the home page', '/index.html': 'the home page', '/how-it-works.html': 'How it works', '/pricing.html': 'Pricing', '/questions.html': 'Questions', '/sample-drop.html': 'the sample drop', '/contact.html': 'Contact' };
      var label = 'Back to ' + (names[ref.pathname] || 'where you were');
      [].forEach.call(backs, function (a) {
        a.querySelector('span').textContent = label;
        a.href = ref.pathname + ref.search + ref.hash;
        a.hidden = false;
        a.addEventListener('click', function (ev) { if (history.length > 1) { ev.preventDefault(); history.back(); } });
      });
    }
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

  // Sample dates are counted back from today (never a weekend date), so an example never looks older than the freshness it promises.
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var ago = function (n) { var d = new Date(); d.setDate(d.getDate() - n); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }; // n days back, moved to the Friday before if it lands on a weekend
  [].forEach.call(document.querySelectorAll('[data-ago]'), function (e) { e.textContent = ago(+e.getAttribute('data-ago')); });

  // Hero card: three invented samples and a job-title switch. Nothing plays on its own.
  var picks = build ? [].slice.call(build.querySelectorAll('.pick button')) : [];
  if (picks.length) {
    var src = function (a, n) { return '<span class="src">' + a + ' &middot; ' + ago(n) + '</span>'; };
    var samples = [{
      co: 'Example Software Ltd', sec: 'B2B software &middot; United Kingdom',
      trig: 'Announced its first office in Germany.' + src('Public link', 6),
      ev: 'Eight roles advertised in Berlin, plus a payroll administrator to run payroll in-house.' + src('Evidence link', 3),
      roles: [
        ['Head of People Operations', '<strong>Sam Example</strong>, named on the company&rsquo;s own site', 'I&rsquo;m calling because you&rsquo;ve just opened in Berlin and you&rsquo;re advertising for a payroll administrator to pay your first eight hires there, and we run German payroll for UK companies so that job never lands on your team.'],
        ['Chief Financial Officer', '<strong>Alex Sample</strong>, named at Companies House', 'I&rsquo;m calling because the Berlin office puts you under German payroll rules for the first time and you&rsquo;re about to add a salaried role to handle them, and that role is the cost we take away.'],
        ['Payroll Manager', 'No public name. Find in your tool: &ldquo;Example Software payroll manager&rdquo;', 'I&rsquo;m calling because eight Berlin hires means German tax and social security filings on your desk from their first payday, and we file those for UK payroll teams so you don&rsquo;t have to learn a second system.']
      ]
    }, {
      co: 'Example Logistics Ltd', sec: 'Logistics &middot; United Kingdom',
      trig: 'Appointed its first Chief Information Security Officer.' + src('Press release', 6),
      ev: 'Advert for two security analysts, which says the firm has &ldquo;no out-of-hours cover today&rdquo;.' + src('Careers page', 3),
      roles: [
        ['Chief Information Security Officer', '<strong>Alex Sample</strong>, named in the press release', 'I&rsquo;m calling because you&rsquo;ve just taken over security there and your analyst advert says there is no out-of-hours cover today, and we can watch your nights and weekends while you are still hiring.'],
        ['Head of IT', 'No public name. Find in your tool: &ldquo;Example Logistics head of IT&rdquo;', 'I&rsquo;m calling because your new security chief is hiring analysts for out-of-hours cover that does not exist yet, and until they start the night-time alerts land on your team, which is the gap we cover.']
      ]
    }, {
      co: 'Example Payments Ltd', sec: 'Payments &middot; United Kingdom',
      trig: 'Authorised by the Financial Conduct Authority as an electronic money institution.' + src('Regulator&rsquo;s register', 6),
      ev: 'Advert for compliance analysts to &ldquo;carry out manual customer checks&rdquo;.' + src('Job advert', 3),
      roles: [
        ['Head of Compliance', '<strong>Jo Sample</strong>, named on the regulator&rsquo;s register', 'I&rsquo;m calling because your authorisation has just come through and you&rsquo;re hiring analysts to check customers by hand, and we automate those checks so your team only sees the cases that need a person.'],
        ['Chief Operating Officer', '<strong>Sam Example</strong>, named at Companies House', 'I&rsquo;m calling because you&rsquo;ve just been authorised and you&rsquo;re adding headcount to check customers by hand, and that cost climbs with every customer you sign, which is the cost we take out.']
      ]
    }];
    var el = function (id) { return document.getElementById(id); };
    var rolesEl = el('s-roles'), now = 0;
    var showAll = function () {
      build.picked = true;
      [].forEach.call(build.querySelectorAll('.step'), function (s) { s.classList.add('on'); });
      el('score').textContent = '5'; build.classList.add('done');
    };
    var role = function (r) {
      var R = samples[now].roles[r];
      [].forEach.call(rolesEl.children, function (b, m) { b.setAttribute('aria-pressed', m === r ? 'true' : 'false'); });
      el('s-who').innerHTML = R[1]; el('s-open').innerHTML = R[2];
    };
    var sample = function (n) {
      now = n; var S = samples[n];
      el('s-co').innerHTML = S.co; el('s-sec').innerHTML = S.sec; el('s-trig').innerHTML = S.trig; el('s-ev').innerHTML = S.ev;
      rolesEl.innerHTML = S.roles.map(function (R, m) { return '<button type="button" aria-pressed="' + (m ? 'false' : 'true') + '">' + R[0] + '</button>'; }).join('');
      role(0);
    };
    rolesEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null; if (!b) return;
      showAll(); role([].indexOf.call(rolesEl.children, b));
    });
    picks.forEach(function (b, n) {
      b.addEventListener('click', function () {
        picks.forEach(function (o, m) { o.setAttribute('aria-pressed', m === n ? 'true' : 'false'); });
        sample(n); showAll();
      });
    });
  }

  // Five-test self-check: tick boxes, a line for every score. Nothing is stored or sent.
  var check = document.getElementById('check');
  if (check) {
    var boxes = [].slice.call(check.querySelectorAll('input[type=checkbox]'));
    var LINES = [
      'Most lists start here: a name and a number. An RQL passes all five tests before anyone dials. \u00a3750 buys 30 of them.',
      'Your callers know who to ring, not why now. Every RQL arrives with all five done.',
      'The research has started, but most of it is missing when the call begins. Every RQL arrives with all five done.',
      'Your team does real work on each account. An RQL arrives with the missing two done as well.',
      'Close. The one test you skip is the one that lets a weak account through. An RQL passes all five before it reaches you.',
      'You already do what we do. If it is working, you do not need us. If it is eating your callers\u2019 week, that is the work \u00a3750 takes off them.'
    ];
    var tally = function () {
      var miss = boxes.filter(function (b) { return !b.checked; }).map(function (b) { return b.getAttribute('data-t'); }), n = 5 - miss.length;
      document.getElementById('k-wait').hidden = true; document.getElementById('k-out').hidden = false;
      document.getElementById('k-n').textContent = n + ' of 5';
      document.getElementById('k-line').textContent = LINES[n];
      document.getElementById('k-miss').textContent = miss.length ? 'Not ticked: ' + miss.join(', ') + '.' : '';
      document.getElementById('k-out').className = n === 5 ? 'ours' : '';
    };
    boxes.forEach(function (b) { b.addEventListener('change', tally); });
  }

  // List against RQL: a two-way switch
  var swap = document.getElementById('swap');
  if (swap) {
    var sw = [].slice.call(swap.querySelectorAll('.swap-tabs button'));
    sw.forEach(function (b, n) {
      b.addEventListener('click', function () {
        swap.setAttribute('data-on', String(n));
        sw.forEach(function (o, m) { o.setAttribute('aria-pressed', m === n ? 'true' : 'false'); });
      });
    });
  }

  // Sample drop file: the table on the page can be saved as a CSV file
  var csvBtn = document.getElementById('csv'), sheet = document.getElementById('drop-table');
  if (csvBtn && sheet && window.Blob && window.URL && URL.createObjectURL) {
    csvBtn.hidden = false;
    csvBtn.addEventListener('click', function () {
      var out = [].map.call(sheet.rows, function (r) {
        return [].map.call(r.cells, function (c) { return '"' + c.textContent.replace(/"/g, '""') + '"'; }).join(',');
      }).join('\r\n');
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['﻿' + out], { type: 'text/csv;charset=utf-8' }));
      a.download = 'first-dial-sample-drop.csv'; document.body.appendChild(a); a.click(); a.remove();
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
      b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { stop(); pick(i); } });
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
  // Game: Find the RQL. Round 1 dials your list, round 2 dials an RQL drop. Invented companies. Nothing is stored or sent.
  var gField = document.getElementById('g-field');
  if (gField) {
    var gSectors = ['Hotels', 'Logistics', 'Furniture', 'Publishing', 'Foods', 'Energy', 'Travel', 'Retail', 'Biotech', 'Games', 'Insurance', 'Packaging', 'Telecoms', 'Education', 'Design', 'Freight'];
    var gSuffix = ['Ltd', 'Group', 'UK', 'Holdings', 'Partners', 'Systems'];
    var gPlaces = ['Leeds', 'Bristol', 'Glasgow', 'Cardiff', 'Manchester', 'Belfast', 'Reading', 'Norwich'];
    var gFails = [
      ['Company', 'A UK franchise of an overseas group. Payroll is run by the parent company, so no one here can buy it.'],
      ['Company', 'Every employee is in the UK. No overseas staff to pay.'],
      ['Company', 'Already uses a payroll provider for its overseas staff, signed last year.'],
      ['Company', 'In administration since the autumn. Not hiring anyone.'],
      ['Trigger', 'Nothing has changed here in six months.'],
      ['Trigger', 'Opened an office abroad, but that was 11 weeks ago. The moment has passed.'],
      ['Trigger', 'Raised funding last week. So every other caller is ringing them too, and it says nothing about payroll.'],
      ['Trigger', 'A rumour of expansion on a forum. No date and no source you could quote.'],
      ['Evidence', 'One news article says they are hiring abroad. Their careers page shows no such roles.'],
      ['Evidence', 'The overseas job advert was taken down three weeks ago.'],
      ['Evidence', 'They did open abroad, but nothing shows who runs payroll or whether it is a problem.'],
      ['People', 'The Head of People on your list left four months ago.'],
      ['People', 'The finance lead left in October and the role is still empty. There is no one to ask for.'],
      ['People', 'Right name, but the job title on your list is two years out of date.'],
      ['Openers', 'A real change and a real person, but nothing ties it to payroll. You would have nothing to say.'],
      ['Openers', 'The only angle is "congratulations on the news". That is not a reason to take a call.']
    ];
    var gWins = [
      ['Example Software Ltd', 'B2B software, 120 staff', 'Announced its first office in Germany, 6 days ago.', 'Eight roles advertised in Berlin, plus a payroll administrator to run payroll in-house.', 'Head of People Operations', 'I&rsquo;m calling because you&rsquo;ve just opened in Berlin and you&rsquo;re advertising for a payroll administrator to pay your first eight hires there, and we run German payroll for UK companies so that job never lands on your team.', 'They are about to hire someone to run German payroll. Call before that hire is made and you are the alternative. Call after and the decision is taken.'],
      ['Example Robotics Ltd', 'Robotics, 240 staff', 'Announced a new engineering site in Poland, 4 days ago.', 'An advert for a finance assistant in Krak&oacute;w lists &ldquo;preparing monthly payroll in spreadsheets&rdquo;.', 'Finance Director', 'I&rsquo;m calling because you&rsquo;re opening in Krak&oacute;w and the finance role you&rsquo;re advertising there includes running payroll in spreadsheets, and we run Polish payroll for UK companies so that work never starts.', 'Polish payroll is about to be run by hand in spreadsheets. This is the week the problem starts, so it is the week they will listen.'],
      ['Example Media Ltd', 'Media, 310 staff', 'Bought a 40-person studio in Dublin, 9 days ago.', 'An advert for a people coordinator says the role will &ldquo;move the Dublin team onto group payroll&rdquo;.', 'Head of People', 'I&rsquo;m calling because you&rsquo;ve just taken on 40 people in Dublin and you&rsquo;re hiring someone to move them onto group payroll, and we run Irish payroll for UK companies so that move is done for you.', 'Forty people have to be paid under Irish rules from their next payday. The work is already on someone&rsquo;s desk.']
    ];
    var gWhy = {
      Company: 'Why it matters: a company that does not fit will not buy, whatever has changed there.',
      Trigger: 'Why it matters: without a recent change there is no reason to call this week instead of any other.',
      Evidence: 'Why it matters: a change on its own proves nothing. Evidence shows the company really has the problem you solve.',
      People: 'Why it matters: a reason to call is only useful if it reaches the person who owns the problem.',
      Openers: 'Why it matters: if the change does not tie to what you sell, the call has no first line.'
    };
    var gN = 96, gMax = 10, gSecs = 60, gCost = 8, gCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var gStage = document.getElementById('g-stage'), gCard = document.getElementById('g-card'), gEnd = document.getElementById('g-end'), gStartBox = document.getElementById('g-start');
    var gDials = document.getElementById('g-dials'), gDialsL = document.getElementById('g-dials-l'), gFound = document.getElementById('g-found'), gHint = document.getElementById('g-hint');
    var gTime = document.getElementById('g-time'), gTimeL = document.getElementById('g-time-l');
    var gRound, gLeft, gT, gTimer, gBusy, gOver, gWinAt, gOrder, gUsed, gHit, gTally, gNames, gFirst, gFirstDials, gSel, gFate, gSeq, gSeq2;
    var gShuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
    var gSheet = function (on) { gStage.classList.toggle('sheet', on); };
    var gShow = function (html, ok) { gCard.className = 'g-card' + (ok ? ' ok' : ''); gCard.innerHTML = html; gCard.scrollTop = 0; gSheet(true); };
    var gBtn = function (k, label, ghost) { return '<button type="button" class="btn' + (ghost ? ' ghost' : '') + ' small" data-g="' + k + '">' + label + '</button>'; };
    var gWinHtml = function (W, head) {
      return '<small>' + head + '</small><h3>' + W[0] + '</h3><p class="g-sec">' + W[1] + '</p><p class="g-tag">Passes all five tests</p>' +
        '<dl><dt>Trigger</dt><dd>' + W[2] + '</dd><dt>Evidence</dt><dd>' + W[3] + '</dd><dt>Why now</dt><dd>' + W[6] + '</dd><dt>Ask for</dt><dd>' + W[4] + '</dd><dt>Opener</dt><dd class="op">&ldquo;' + W[5] + '&rdquo;</dd></dl>';
    };
    var gName = function (n) { var w = gWinAt.indexOf(n); return w > -1 ? gWins[w][0] : gNames[n]; };
    var gRow = function (n) {
      var w = gWinAt.indexOf(n), sec = w > -1 ? gWins[w][1].split(',')[0] : gNames[n].split(' ')[1];
      return '<div class="g-row"><div><span>Sector</span>' + sec + '</div><div><span>Staff</span>' + (w > -1 ? gWins[w][1].split(', ')[1].split(' ')[0] : 90 + (n * 37) % 380) + '</div><div><span>Base</span>' + gPlaces[(n * 7) % gPlaces.length] + '</div></div>';
    };
    var gCount = function () { gDials.textContent = gLeft; gFound.textContent = gHit.length; };
    var gTick = function () { gTime.textContent = Math.max(0, gT); gTime.classList.toggle('low', gRound === 1 && gT <= 10); };
    var gFateOf = function (n) { if (gFate[n] === undefined) { gFate[n] = gOrder[gUsed % gOrder.length]; gUsed++; } return gFails[gFate[n]]; };
    var gUnsel = function () { if (gSel !== null && gField.children[gSel]) gField.children[gSel].classList.remove('sel'); gSel = null; };
    var gEndRound1 = function (why) {
      gOver = true; clearInterval(gTimer); gTimer = null; gUnsel();
      [].forEach.call(gField.children, function (b) { b.disabled = true; });
      gFirst = gHit.length; gFirstDials = gMax - gLeft;
      var keys = Object.keys(gTally).sort(function (x, y) { return gTally[y] - gTally[x]; });
      gHint.textContent = why + (gFirst ? ' You found ' + gFirst + ' of 3.' : ' No reason to call.');
      var html = '<div class="g-next"><p><b>' + why + ' ' + (gFirst ? 'You found ' + gFirst + ' of 3.' : 'No reason to call.') + '</b>' +
        (keys.length ? ' Where your picks failed:</p><ul class="g-chips">' + keys.map(function (k) { return '<li>' + k + '<b>' + gTally[k] + '</b></li>'; }).join('') + '</ul>' : '</p>') +
        gBtn('r2', 'Now dial from an RQL drop') + '</div>';
      if (gCard.querySelector('.g-acts, .g-close')) gShow('<small>Round 1 &middot; Your list</small>' + html, false);
      else gCard.insertAdjacentHTML('beforeend', html);
      gSheet(true);
    };
    var gStartRound2 = function () {
      gRound = 2; gOver = false; gLeft = 3; gHit = []; gSeq2 = [];
      gDialsL.textContent = 'dials in the drop'; gCount(); gTime.textContent = '–'; gTime.classList.remove('low'); gTimeL.textContent = 'no research needed';
      gField.classList.add('r2');
      [].forEach.call(gField.children, function (b, n) { b.className = gWinAt.indexOf(n) > -1 ? 'lit' : ''; b.disabled = gWinAt.indexOf(n) < 0; });
      gHint.textContent = 'Round 2. Three dials, three reasons to call.';
      gCard.className = 'g-card'; gCard.innerHTML = '<p class="g-round">Round 2 &middot; An RQL drop</p><p class="g-wait">Same list. This time the research is done: the three green dots are the accounts in your drop. Dial each one.</p>';
      gSheet(false);
      gStage.scrollIntoView({ block: 'start', behavior: gCalm ? 'auto' : 'smooth' });
    };
    var gFinal = function () {
      gSheet(false);
      document.getElementById('g-vs-1').textContent = gFirst + ' of 3';
      document.getElementById('g-vs-1').nextElementSibling.textContent = 'in ' + gFirstDials + ' dial' + (gFirstDials === 1 ? '' : 's');
      gEnd.hidden = false;
      gEnd.scrollIntoView({ block: 'start', behavior: gCalm ? 'auto' : 'smooth' });
    };
    var gAfter = function () {
      if (gRound === 1 && (gLeft <= 0 || gHit.length === 3)) gEndRound1(gHit.length === 3 ? 'All three found.' : 'Out of dials.');
      else if (gRound === 2 && gLeft <= 0) { gOver = true; gCard.insertAdjacentHTML('beforeend', '<div class="g-next"><p><b>Three dials, three reasons to call.</b></p>' + gBtn('end', 'See the difference') + '</div>'); }
    };
    var gDialNow = function (n) {
      var b = gField.children[n];
      gBusy = true; gUnsel();
      [].forEach.call(gField.querySelectorAll('.now'), function (o) { o.classList.remove('now'); });
      gHint.textContent = 'Dialling…'; b.classList.add('ring');
      setTimeout(function () {
        b.classList.remove('ring'); gBusy = false;
        if (gOver && gRound === 1) return;
        gLeft--;
        var w = gWinAt.indexOf(n), of = gRound === 1 ? gMax : 3, head = 'Dial ' + (of - gLeft) + ' of ' + of;
        if (w > -1) {
          b.classList.remove('lit', 'res-ok'); b.classList.add('hit'); b.disabled = true; gHit.push(w); gCount();
          (gRound === 1 ? gSeq : gSeq2).push(1);
          gShow(gWinHtml(gWins[w], head) + (gLeft > 0 && gHit.length < 3 ? '<div class="g-acts" style="margin-top:1rem">' + (gRound === 1 ? gBtn('close', 'Keep dialling', true) : gBtn('next', 'Next dial')) + '</div>' : ''), true);
          gHint.textContent = gRound === 1 ? 'Found one. ' + (3 - gHit.length) + ' still to find.' : (gLeft ? gLeft + ' to go.' : 'Every dial had a reason.');
        } else {
          var F = gFateOf(n); gSeq.push(0);
          gTally[F[0]] = (gTally[F[0]] || 0) + 1; gCount();
          b.classList.add('dead', 'now'); b.disabled = true; b.setAttribute('aria-label', gNames[n] + '. Dialled. Failed the ' + F[0] + ' test.');
          gShow('<small>' + head + '</small><h3>' + gNames[n] + '</h3>' + gRow(n) + '<p class="g-tag">Fails: ' + F[0] + '</p><p class="g-say">' + F[1] + '</p><p class="g-matter">' + gWhy[F[0]] + '</p>' + (gLeft > 0 ? '<div class="g-acts" style="margin-top:1rem">' + gBtn('close', 'Keep dialling', true) + '</div>' : ''), false);
          gHint.textContent = 'No reason to call. Try another.';
        }
        gAfter();
      }, gCalm ? 0 : 650);
    };
    var gResearch = function (n) {
      var b = gField.children[n];
      gBusy = true; gUnsel();
      var gFrom = gT, gStep = 0; gT -= gCost;
      var gRun = setInterval(function () { gStep++; gTime.textContent = Math.max(0, gFrom - gStep); if (gStep >= gCost) { clearInterval(gRun); gTick(); } }, gCalm ? 1 : 100);
      gTimeL.insertAdjacentHTML('afterend', '<em class="g-cost">\u22128s</em>'); setTimeout(function () { var c = gStage.querySelector('.g-cost'); if (c) c.remove(); }, 1300);
      gHint.textContent = 'Researching\u2026'; b.classList.add('ring', 'res');
      setTimeout(function () {
        b.classList.remove('ring', 'res'); gBusy = false;
        var w = gWinAt.indexOf(n);
        if (w > -1) {
          b.classList.add('res-ok'); b.setAttribute('aria-label', gWins[w][0] + '. Researched: passes all five tests.');
          gShow('<small>Research &middot; 8 seconds</small><h3>' + gWins[w][0] + '</h3><p class="g-sec">' + gWins[w][1] + '</p><p class="g-tag">Passes all five tests</p><dl><dt>Trigger</dt><dd>' + gWins[w][2] + '</dd><dt>Evidence</dt><dd>' + gWins[w][3] + '</dd></dl><div class="g-acts" style="margin-top:1rem">' + gBtn('dial:' + n, 'Dial') + '</div>', true);
          gHint.textContent = 'This one has a reason to call. Dial it.';
          gSel = n;
        } else {
          var F = gFateOf(n);
          gTally[F[0]] = (gTally[F[0]] || 0) + 1;
          b.classList.add('res-no'); b.disabled = true; b.setAttribute('aria-label', gNames[n] + '. Researched: fails the ' + F[0] + ' test.');
          gShow('<small>Research &middot; 8 seconds</small><h3>' + gNames[n] + '</h3>' + gRow(n) + '<p class="g-tag">Fails: ' + F[0] + '</p><p class="g-say">' + F[1] + '</p><p class="g-matter">No dial wasted, but 8 seconds gone.</p><div class="g-acts" style="margin-top:1rem">' + gBtn('close', 'Keep looking', true) + '</div>', false);
          gHint.textContent = 'Not this one. Keep looking.';
        }
        if (gT <= 0) gEndRound1('Out of time.');
      }, gCalm ? 0 : 900);
    };
    var gPick = function (n, b) {
      if (gOver || gBusy || b.disabled) return;
      if (gRound === 2) { gDialNow(n); return; }
      if (!gTimer) gTimer = setInterval(function () { if (gBusy) return; gT--; gTick(); if (gT <= 0) gEndRound1('Out of time.'); }, 1000);
      if (b.classList.contains('res-ok')) { gDialNow(n); return; }
      gUnsel(); gSel = n; b.classList.add('sel');
      gShow('<small>What your list shows</small><h3>' + gName(n) + '</h3>' + gRow(n) + '<p class="g-note">It fits your profile, like every other dot. Nothing here says why they would take your call this week.</p><div class="g-acts">' + gBtn('dial:' + n, 'Dial') + gBtn('res:' + n, 'Research &middot; 8 seconds', true) + '</div>', false);
      gHint.textContent = 'Dial it, or research it first.';
    };
    var gStart = function () {
      clearInterval(gTimer); gTimer = null;
      gRound = 1; gOver = false; gBusy = false; gLeft = gMax; gT = gSecs; gUsed = 0; gHit = []; gTally = {}; gFate = {}; gSel = null; gSeq = []; gSeq2 = [];
      gOrder = gShuffle(gFails.map(function (f, n) { return n; }));
      gWinAt = gShuffle(Array.apply(null, Array(gN)).map(function (x, n) { return n; })).slice(0, 3);
      gShuffle(gWins);
      var names = []; gSectors.forEach(function (s) { gSuffix.forEach(function (x) { names.push('Example ' + s + ' ' + x); }); }); gNames = gShuffle(names);
      gDialsL.textContent = 'dials left'; gTimeL.textContent = 'seconds'; gCount(); gTick(); gHint.textContent = 'Pick a company.';
      gEnd.hidden = true; gField.classList.remove('r2'); gField.innerHTML = ''; gSheet(false);
      gCard.className = 'g-card'; gCard.innerHTML = '<p class="g-round">Round 1 &middot; Your list</p><p class="g-wait">Every dot is a company on your list. They all look the same. That is the problem.</p>';
      for (var n = 0; n < gN; n++) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', gNames[n] + ', not dialled'); b.innerHTML = '<i></i>'; (function (n, b) { b.addEventListener('click', function () { gPick(n, b); }); })(n, b); gField.appendChild(b); }
    };
    gCard.addEventListener('click', function (e) {
      var g = e.target.getAttribute && e.target.getAttribute('data-g'); if (!g) return;
      if (g === 'next' && !gBusy) { var nx = gField.querySelector('button.lit'); if (nx) gDialNow([].indexOf.call(gField.children, nx)); return; }
      if (g === 'close') { gUnsel(); gSheet(false); gHint.textContent = 'Pick a company.'; gCard.className = 'g-card'; gCard.innerHTML = '<p class="g-round">Round 1 &middot; Your list</p><p class="g-wait">' + gLeft + ' dial' + (gLeft === 1 ? '' : 's') + ' left. Pick another company.</p>'; var nf = gField.querySelector('button:not(:disabled)'); if (nf) nf.focus({ preventScroll: true }); }
      else if (g === 'r2') gStartRound2();
      else if (g === 'end') gFinal();
      else if (g.indexOf('dial:') === 0 && !gBusy && !gOver) gDialNow(+g.slice(5));
      else if (g.indexOf('res:') === 0 && !gBusy && !gOver) gResearch(+g.slice(4));
    });
    document.getElementById('g-go').addEventListener('click', function () {
      gStartBox.hidden = true;
      if (window.matchMedia('(max-width: 760px)').matches) gStage.scrollIntoView({ block: 'start', behavior: gCalm ? 'auto' : 'smooth' });
      if (!gTimer) gTimer = setInterval(function () { if (gBusy) return; gT--; gTick(); if (gT <= 0) gEndRound1('Out of time.'); }, 1000);
      var f0 = gField.querySelector('button'); if (f0) f0.focus({ preventScroll: true });
    });
    document.getElementById('g-again').addEventListener('click', function () { gStart(); gStartBox.hidden = false; gStage.scrollIntoView({ block: 'start' }); });
    gStart();
  }

  var f = document.getElementById('brief'); if (!f) return;
  var err = document.getElementById('brief-err'), ok = document.getElementById('brief-ok'), how = document.getElementById('brief-how');
  var btn = f.querySelector('button[type=submit]');
  var rows = [['name', 'Name'], ['email', 'Work email'], ['agency', 'Company'], ['sells', 'What is being sold'], ['profile', 'Who it is sold to'], ['titles', 'Job titles to call'], ['signals', 'Signals in mind'], ['fresh', 'Signal freshness'], ['exclude', 'Leave out'], ['phone', 'Phone'], ['notes', 'Anything else']];
  if (KEY && how) how.textContent = 'Press send and your request reaches us straight away.';
  // What the visitor is asking for: free samples by default, or the plan whose button they pressed on the pricing page
  var WANT = {
    sample: ['Get 3 sample RQLs <span class="signal">free.</span>', 'Tell us about one live campaign. We reply within one working day. If RQLs will help, your 3 samples arrive within five working days. Nothing to sign. One sample per company.', 'Sample request', 'Request for 3 sample RQLs'],
    trial: ['Ask about a <span class="signal">trial batch.</span>', 'Tell us about the campaign. We reply within one working day, and we test your brief before anything is paid. Sending this form commits you to nothing.', 'Trial batch enquiry', 'Enquiry: trial batch, 15 accounts, \u00a3450'],
    monthly: ['Start a <span class="signal">monthly campaign.</span>', 'Tell us about the campaign. We reply within one working day, and we test your brief before your first month starts. Sending this form commits you to nothing.', 'Monthly enquiry', 'Enquiry: monthly, 30 accounts, \u00a3750 a month'],
    founding: ['Ask about the <span class="signal">founding rate.</span>', 'Tell us about the campaign. We reply within one working day with the founding rate and the founding meetings promise, and we test your brief before your first month starts. Sending this form commits you to nothing.', 'Founding rate enquiry', 'Enquiry: founding rate, \u00a3500 a month for three months, and the founding meetings promise'],
    quarterly: ['Ask about <span class="signal">quarterly.</span>', 'Tell us about the campaign. We reply within one working day, and we test your brief before your first month starts. Sending this form commits you to nothing.', 'Quarterly enquiry', 'Enquiry: quarterly, 30 accounts, \u00a3675 a month']
  };
  var wantH = document.getElementById('want-h'), wantP = document.getElementById('want-p');
  var want = function () { var c = f.querySelector('input[name=want]:checked'); return c && WANT[c.value] ? c.value : 'sample'; };
  var showWant = function () { var w = WANT[want()]; if (wantH) wantH.innerHTML = w[0]; if (wantP) wantP.textContent = w[1]; };
  var m = /[?&]plan=(trial|monthly|quarterly|founding)\b/.exec(window.location.search);
  if (m) { var pick = f.querySelector('input[name=want][value=' + m[1] + ']'); if (pick) pick.checked = true; }
  [].forEach.call(f.querySelectorAll('input[name=want]'), function (r) { r.addEventListener('change', showWant); });
  showWant();
  var viaEmailApp = function (subject, lines) {
    window.location.href = 'mailto:contact@firstdial.co.uk?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
  };
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    f.classList.add('tried');
    if (!f.checkValidity()) { err.textContent = 'Please fill in the six boxes above the optional section.'; err.hidden = false; var bad = f.querySelector(':invalid'); if (bad) bad.focus(); return; }
    err.hidden = true;
    var W = WANT[want()];
    var subject = W[2] + ': ' + f.elements.agency.value.trim();
    var lines = [W[3], ''], data = { access_key: KEY, subject: subject, botcheck: f.elements.botcheck.checked };
    rows.forEach(function (r) { var v = (f.elements[r[0]].value || '').trim(); if (v) { lines.push(r[1] + ': ' + v); data[r[1]] = v; } });
    var tools = [].slice.call(f.querySelectorAll('input[name=tool]:checked')).map(function (c) { return c.value; }).join(', ');
    if (tools) { lines.push('Data tools: ' + tools); data['Data tools'] = tools; }
    if (f.elements.call && f.elements.call.checked) { lines.push('Call: yes, wants a short call'); data['Call'] = 'Yes, wants a short call'; }
    data.email = f.elements.email.value.trim(); data['Asking for'] = W[3];
    if (!KEY) { viaEmailApp(subject, lines); return; }
    btn.disabled = true; btn.textContent = 'Sending';
    fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (r.status !== 200) throw new Error('not sent'); f.reset(); f.classList.remove('tried'); showWant(); ok.hidden = false; btn.textContent = 'Sent'; })
      .catch(function () {
        btn.disabled = false; btn.textContent = 'Send my request';
        err.textContent = 'That did not send. We have opened it in your email app instead, or you can write to contact@firstdial.co.uk.'; err.hidden = false;
        viaEmailApp(subject, lines);
      });
  });
})();

/* Funnel: a step's line shows only while that step is hovered, focused or tapped. Nothing is stored or sent. */
(function () {
  var note = document.getElementById('funnel-note');
  if (!note) return;
  var steps = document.querySelectorAll('.funnel li[data-out]');
  var touch = window.matchMedia && window.matchMedia('(hover: none)').matches;
  var hint = touch ? 'Tap a step to see what it leaves out.' : 'Hover over a step to see what it leaves out.';
  function rest() {
    for (var i = 0; i < steps.length; i++) steps[i].classList.remove('on');
    note.classList.add('hint');
    note.firstChild.textContent = '';
    note.lastChild.textContent = hint;
  }
  function show(li) {
    for (var i = 0; i < steps.length; i++) steps[i].classList.toggle('on', steps[i] === li);
    note.classList.remove('hint');
    note.firstChild.textContent = li.getAttribute('data-k');
    note.lastChild.textContent = li.getAttribute('data-out');
  }
  note.hidden = false;
  rest();
  for (var j = 0; j < steps.length; j++) {
    (function (li) {
      li.addEventListener('mouseenter', function () { show(li); });
      li.addEventListener('mouseleave', function () { if (!touch) { rest(); li.blur(); } });
      li.addEventListener('focus', function () { show(li); });
      li.addEventListener('blur', rest);
      li.addEventListener('click', function (e) {
        if (touch && li.classList.contains('on') && li.getAttribute('data-tap') === '1') { li.removeAttribute('data-tap'); li.blur(); rest(); }
        else { show(li); li.setAttribute('data-tap', '1'); }
        e.stopPropagation();
      });
    })(steps[j]);
  }
  // The two rules light up the funnel step they belong to.
  var rules = document.querySelectorAll('.rules [data-step]');
  for (var r = 0; r < rules.length; r++) {
    (function (ru) {
      var li = steps[+ru.getAttribute('data-step')];
      var on = function () { show(li); ru.classList.add('on'); };
      var off = function () { ru.classList.remove('on'); rest(); };
      ru.addEventListener('mouseenter', on); ru.addEventListener('focus', function () { if (!touch) on(); });
      ru.addEventListener('mouseleave', function () { if (!touch) { off(); ru.blur(); } });
      ru.addEventListener('blur', function () { if (!touch) off(); });
      ru.addEventListener('click', function (e) { if (touch && ru.getAttribute('data-tap') === '1') { ru.removeAttribute('data-tap'); off(); } else { for (var k = 0; k < rules.length; k++) { rules[k].classList.remove('on'); rules[k].removeAttribute('data-tap'); } on(); ru.setAttribute('data-tap', '1'); } e.stopPropagation(); });
    })(rules[r]);
  }
  document.addEventListener('click', function () { if (touch) { for (var k = 0; k < rules.length; k++) { rules[k].classList.remove('on'); rules[k].removeAttribute('data-tap'); } rest(); } });
})();

// Hero copy: centre it in the visible screen below the header, and keep it there while it follows the card (wide screens only)
(function () {
  var c = document.querySelector('.hero.v3 .hero-copy');
  if (!c || !window.matchMedia) return;
  var mq = window.matchMedia('(min-width: 901px)');
  var fit = function () {
    if (!mq.matches) { c.style.removeProperty('--ht'); c.style.removeProperty('--hm'); return; }
    var hd = document.querySelector('.site-header'), hh = hd ? hd.offsetHeight : 68, vh = window.innerHeight, h = c.offsetHeight;
    var top = hh + Math.max(16, (vh - hh - h) / 2);
    c.style.setProperty('--hm', '0px');
    var y0 = c.getBoundingClientRect().top + window.pageYOffset;
    c.style.setProperty('--ht', Math.round(top) + 'px');
    c.style.setProperty('--hm', Math.max(0, Math.round(top - y0)) + 'px');
    var card = c.nextElementSibling, ct = card ? card.getBoundingClientRect().top + window.pageYOffset : y0;
    c.style.setProperty('--hb', Math.max(0, Math.round(Math.max(top, y0) - ct)) + 'px');
  };
  fit();
  window.addEventListener('resize', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();

/* Phone layout 10 Dec: menu, sticky free-sample bar, compact sample card, swipe dots */
(function () {
  var mq = window.matchMedia('(max-width: 760px)');
  var mb = document.getElementById('menu-btn'), mn = document.getElementById('mnav');
  if (mb && mn) {
    var setMenu = function (open) { mb.setAttribute('aria-expanded', open ? 'true' : 'false'); mn.hidden = !open; };
    mb.addEventListener('click', function () { setMenu(mn.hidden); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mn.hidden) { setMenu(false); mb.focus(); } });
    mn.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    mq.addEventListener && mq.addEventListener('change', function () { if (!mq.matches) setMenu(false); });
  }
  var bar = document.getElementById('mbar');
  if (bar && !/contact\.html/.test(location.pathname) && 'IntersectionObserver' in window) {
    document.body.classList.add('has-mbar');
    var link = bar.querySelector('a');
    var start = document.querySelector('main .cta') || document.querySelector('main h1');
    var ends = document.querySelectorAll('.final, .site-footer');
    var past = false, atEnd = false;
    var upd = function () { var on = past && !atEnd && mq.matches; bar.classList.toggle('on', on); bar.setAttribute('aria-hidden', on ? 'false' : 'true'); link.tabIndex = on ? 0 : -1; };
    if (start) new IntersectionObserver(function (es) { es.forEach(function (e) { past = !e.isIntersecting && e.boundingClientRect.top < 0; }); upd(); }).observe(start);
    else past = true;
    var vis = new Set();
    var eo = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); }); atEnd = vis.size > 0; upd(); });
    ends.forEach(function (el) { eo.observe(el); });
    mq.addEventListener && mq.addEventListener('change', upd);
  }
  var at = document.getElementById('all-tests');
  if (at) {
    var card = at.closest('.rql');
    at.addEventListener('click', function () { var f = card.classList.toggle('full'); at.setAttribute('aria-expanded', f ? 'true' : 'false'); at.textContent = f ? 'Show fewer' : 'See all five tests'; });
  }
  document.querySelectorAll('.props.three, .month, .promises').forEach(function (row) {
    var items = row.children; if (items.length < 2) return;
    var dots = document.createElement('div'); dots.className = 'swipe-dots'; dots.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < items.length; i++) dots.appendChild(document.createElement('i'));
    row.parentNode.insertBefore(dots, row.nextSibling);
    var mark = function () {
      var x = row.scrollLeft, best = 0, bd = 1e9;
      for (var i = 0; i < items.length; i++) { var d = Math.abs(items[i].offsetLeft - items[0].offsetLeft - x); if (d < bd) { bd = d; best = i; } }
      if (x + row.clientWidth >= row.scrollWidth - 4) best = items.length - 1;
      for (var j = 0; j < dots.children.length; j++) dots.children[j].classList.toggle('on', j === best);
    };
    row.addEventListener('scroll', function () { window.requestAnimationFrame(mark); }, { passive: true });
    mark();
  });
})();
(function () {
  var b = document.getElementById('check-open'), c = document.getElementById('check');
  if (!b || !c) return;
  b.addEventListener('click', function () { var o = c.classList.toggle('open'); b.setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) c.classList.add('in'); });
})();

// How it works: the scan. A market of dots, one sweep for the agreed signals, two checks, people confirmed, 30 land in the month. Plays on its own.
(function () {
  var cv = document.getElementById('scan-cv'); if (!cv) return;
  var cap = document.getElementById('scan-cap'), capH = document.getElementById('scan-h'), capS = document.getElementById('scan-s'), steps = [].slice.call(document.getElementById('scan-steps').children);
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var acct = document.getElementById('scan-acct'), arows = acct ? [].slice.call(acct.querySelectorAll('dl > div')) : [];
  var CAPS = [
    ['Your whole market, <i>watched.</i>', 'Every company in the territory and profile you set.'],
    ['Scanned for <i>your signals.</i>', 'Only the changes we agreed with you, caught while they are fresh.'],
    ['Every reason <i>checked twice.</i>', 'No evidence, no place on your list.'],
    ['The right people, <i>confirmed.</i>', 'Named contacts are confirmed still in post.'],
    ['30 accounts, <i>every month.</i>', 'Delivered to your team in weekly drops.'],
    ['Every one, <i>a reason to call.</i>', 'Your team knows why before they dial.']];
  var TAGS = ['Funding round \u00b7 3 days ago', 'New office \u00b7 6 days ago', 'Contract win \u00b7 2 days ago', 'Acquisition \u00b7 5 days ago', 'Hiring surge \u00b7 4 days ago', 'New market \u00b7 9 days ago', 'Product launch \u00b7 2 days ago', 'New site \u00b7 7 days ago', 'New leader \u00b7 11 days ago'];
  var PEOPLE = [3, 3, 3, 3, 3, 3, 3, 3, 3, 3], WEEK = [7, 8, 7, 8];
  var T1 = 2.6, SW = 3.0, T2 = 6.0, TP = 10.6, T3 = 13.0, STG = 0.045, FLY = 0.85, TDONE = T3 + 0.45 + 29 * STG + FLY, TOPEN = TDONE + 1.5, TFADE = TOPEN + 8.2, TEND = TFADE + 0.8;
  var G = '47,179,107', A = '233,162,11', INK = '246,242,234', MUT = '169,175,184';
  var ctx = cv.getContext('2d'), W = 0, H = 0, dots = [], chosen = [], pass = [], card = null, r0 = 2, SP = 16, FONT = '"Mona Sans", system-ui, sans-serif';
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var ease = function (v) { v = clamp(v); return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2; };
  var pop = function (v) { v = clamp(v); var c = 1.70158; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
  var build = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), b = cv.getBoundingClientRect();
    W = b.width; H = b.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var seed = 11, rnd = function () { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
    var sp = Math.max(13, Math.min(20, W / 62)), m = sp * 1.3, cols = Math.floor((W - 2 * m) / sp) + 1, rows = Math.floor((H - 2 * m) / sp) + 1;
    var ox = (W - (cols - 1) * sp) / 2, oy = (H - (rows - 1) * sp) / 2;
    SP = sp; r0 = sp * 0.13; dots = [];
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) dots.push({ x: ox + i * sp, y: oy + j * sp, j: (rnd() - 0.5) * 0.25, sel: 0, i: i, r: j });
    // many light up, most fail the first check, more fail the second, 30 land
    var few = W < 560, NSEL = few ? 60 : 98, NF2 = few ? 12 : 24;
    var idx = dots.map(function (_, k) { return k; }); chosen = [];
    var room = function (d, gap) { return d.r >= 1 && d.i >= 1 && d.i <= cols - 2 && chosen.every(function (c) { return Math.abs(c.x - d.x) > sp * gap || Math.abs(c.y - d.y) > sp * 1.9; }); };
    [2.8, 2.1, 1.5, 1.1].forEach(function (gap) {
      var pool = idx.slice();
      while (chosen.length < NSEL && pool.length) { var d = dots[pool.splice(Math.floor(rnd() * pool.length), 1)[0]]; if (!d.sel && room(d, gap)) { d.sel = 1; chosen.push(d); } }
    });
    chosen.sort(function (a, b) { return a.x - b.x || a.y - b.y; });
    var ord = chosen.map(function (_, k) { return k; }), sh = [];
    while (ord.length) sh.push(ord.splice(Math.floor(rnd() * ord.length), 1)[0]);
    sh.forEach(function (k, n) { chosen[k].sel = n < 30 ? 1 : n < 30 + NF2 ? 2 : 3; });
    var tagEvery = few ? 12 : 10;
    chosen.forEach(function (d, n) { d.o = n; d.tag = n % tagEvery === 4 ? TAGS[Math.floor(n / tagEvery) % TAGS.length] : null; });
    pass = chosen.filter(function (d) { return d.sel === 1; });
    var small = W < 560, cw = small ? W * 0.92 : Math.min(W * 0.64, 800), ch = small ? Math.min(H * 0.84, 330) : Math.min(H * 0.84, 340);
    var pad = small ? 12 : 22, hh = small ? 40 : 48, lh = 24, rg = (ch - hh - lh - pad) / 8, colW = (cw - 2 * pad) / 4, tr = Math.min(rg * 0.27, 6.5);
    card = { x: (W - cw) / 2, y: (H - ch) / 2, w: cw, h: ch, pad: pad, hh: hh, lh: lh, colW: colW, tr: tr, small: small };
    var n = 0;
    WEEK.forEach(function (cnt, c) { for (var r = 0; r < cnt; r++, n++) { var d = pass[n]; if (!d) continue; d.n = n; d.pc = PEOPLE[n % 10]; d.tx = card.x + pad + c * colW + tr + (small ? 2 : 10); d.ty = card.y + hh + lh + (r + 0.5) * rg; } });
  };
  var ring = function (x, y, r, a, col, lw) { if (a <= 0.01) return; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.strokeStyle = 'rgba(' + col + ',' + a + ')'; ctx.lineWidth = lw || 1.5; ctx.stroke(); };
  var disc = function (x, y, r, a, col) { if (a <= 0.01 || r <= 0) return; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fillStyle = 'rgba(' + col + ',' + a + ')'; ctx.fill(); };
  var rr = function (x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  var mark = function (x, y, s, a, col, cross) {
    if (a <= 0.01 || s <= 0) return; ctx.beginPath();
    if (cross) { ctx.moveTo(x - s * 0.4, y - s * 0.4); ctx.lineTo(x + s * 0.4, y + s * 0.4); ctx.moveTo(x + s * 0.4, y - s * 0.4); ctx.lineTo(x - s * 0.4, y + s * 0.4); }
    else { ctx.moveTo(x - s * 0.5, y + s * 0.02); ctx.lineTo(x - s * 0.12, y + s * 0.4); ctx.lineTo(x + s * 0.55, y - s * 0.42); }
    ctx.strokeStyle = 'rgba(' + col + ',' + a + ')'; ctx.lineWidth = Math.max(1.8, s * 0.24); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  };
  var stepNow = -1;
  var setStep = function (k) {
    if (k === stepNow) return; stepNow = k;
    steps.forEach(function (li, i) { li.classList.toggle('on', i <= k); });
    var put = function () { capH.innerHTML = CAPS[stepNow][0]; capS.textContent = CAPS[stepNow][1]; };
    if (calm) { put(); return; }
    cap.classList.add('off'); setTimeout(function () { put(); cap.classList.remove('off'); }, 260);
  };
  var draw = function (t) {
    ctx.clearRect(0, 0, W, H);
    var outAll = t > TFADE ? 1 - clamp((t - TFADE) / (TEND - TFADE)) : 1, open = clamp((t - TOPEN) / 0.45), out = outAll * (1 - 0.93 * open);
    var ca = clamp((t - T3) / 0.5), scanX = t >= T1 && t <= T1 + SW ? W * (t - T1) / SW : -1;
    setStep(t < T1 ? 0 : t < T2 ? 1 : t < TP ? 2 : t < T3 ? 3 : t < TOPEN ? 4 : 5);
    var k, d, st, a, q;
    // the market: a field that breathes while it is watched
    var w1 = (t - 0.7) * W * 0.55, w2 = (t - 1.6) * W * 0.55, cx = W / 2, cy = H / 2, ww = SP * 3;
    for (k = 0; k < dots.length; k++) {
      d = dots[k]; if (d.sel) continue;
      var ap0 = clamp((t - d.x / W * 1.2 - 0.05 - d.j) / 0.45); a = ap0 * 0.42; st = T1 + SW * d.x / W;
      if (t < T1 + 0.4) { var ds = Math.sqrt((d.x - cx) * (d.x - cx) + (d.y - cy) * (d.y - cy)), e1 = (ds - w1) / ww, e2 = (ds - w2) / ww; a += ap0 * 0.45 * (Math.exp(-e1 * e1) + Math.exp(-e2 * e2)); }
      var sc = clamp((t - st) / 0.5); a = a * (1 - sc) + 0.1 * sc * ap0; a *= 1 - ca * 0.55;
      disc(d.x, d.y, r0, a * out, INK);
    }
    if (scanX >= 0) {
      var g = ctx.createLinearGradient(scanX - 120, 0, scanX, 0); g.addColorStop(0, 'rgba(' + G + ',0)'); g.addColorStop(1, 'rgba(' + G + ',0.18)');
      ctx.fillStyle = g; ctx.fillRect(scanX - 120, 0, 120, H);
      ctx.fillStyle = 'rgba(' + G + ',0.95)'; ctx.fillRect(scanX - 1, 0, 2, H);
    }
    // the month card
    var landed = 0;
    if (ca > 0) {
      for (k = 0; k < pass.length; k++) if (t >= T3 + 0.45 + pass[k].n * STG + FLY * 0.6) landed++;
      var done = clamp((t - TDONE) / 0.6), c = card;
      ctx.save(); if (done > 0) { ctx.shadowColor = 'rgba(' + G + ',' + 0.45 * done * out + ')'; ctx.shadowBlur = 40; }
      rr(c.x, c.y, c.w, c.h, 16); ctx.fillStyle = 'rgba(28,31,36,' + 0.97 * ca * out + ')'; ctx.fill(); ctx.restore();
      rr(c.x, c.y, c.w, c.h, 16); ctx.strokeStyle = 'rgba(' + G + ',' + (0.55 + 0.45 * done) * ca * out + ')'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.textBaseline = 'middle'; ctx.font = '600 ' + (c.small ? 15 : 17) + 'px ' + FONT;
      ctx.fillStyle = 'rgba(' + INK + ',' + ca * out + ')'; ctx.textAlign = 'left'; ctx.fillText('Your month', c.x + c.pad, c.y + c.hh / 2 + 2);
      ctx.fillStyle = 'rgba(' + G + ',' + ca * out + ')'; ctx.textAlign = 'right'; if (landed) ctx.fillText(landed + (landed === 1 ? ' account' : ' accounts'), c.x + c.w - c.pad, c.y + c.hh / 2 + 2);
      ctx.fillStyle = 'rgba(49,54,62,' + ca * out + ')'; ctx.fillRect(c.x, c.y + c.hh, c.w, 1);
      ctx.font = '650 ' + (c.small ? 10 : 11) + 'px ' + FONT; ctx.textAlign = 'left';
      for (q = 0; q < 4; q++) {
        var la = clamp((t - T3 - 0.3 - q * 0.3) / 0.4) * out;
        ctx.fillStyle = 'rgba(' + MUT + ',' + la + ')'; ctx.fillText('WEEK ' + (q + 1), c.x + c.pad + q * c.colW + (c.small ? 0 : 6), c.y + c.hh + c.lh / 2 + 4);
        if (q) { ctx.fillStyle = 'rgba(49,54,62,' + la + ')'; ctx.fillRect(c.x + c.pad + q * c.colW - (c.small ? 5 : 8), c.y + c.hh + 8, 1, c.h - c.hh - 16); }
      }
      ctx.textAlign = 'left';
    }
    // the accounts that light up
    var tickOut = 1 - clamp((t - TP + 0.2) / 0.4);
    for (k = 0; k < chosen.length; k++) {
      d = chosen[k]; st = T1 + SW * d.x / W;
      var lit = clamp((t - st) / 0.35), ap = clamp((t - d.x / W * 1.2 - 0.05) / 0.45);
      var x = d.x, y = d.y, col = lit > 0 ? G : INK, al = ap * (0.42 + 0.58 * lit), rad = r0 * (1 + 1.5 * pop(lit));
      var fx = d.x / W * 1.1, c1 = T2 + 0.2 + fx, c2 = T2 + 1.95 + fx, p1 = clamp((t - c1) / 0.4), p2 = clamp((t - c2) / 0.4), gone = 0, bad = 0;
      if (d.sel === 3 && p1 > 0) { col = A; bad = p1; gone = clamp((t - c1 - 0.5) / 0.6); al *= 1 - gone; }
      if (d.sel === 2 && p2 > 0) { col = A; bad = p2; gone = clamp((t - c2 - 0.5) / 0.6); al *= 1 - gone; }
      var m = d.sel === 1 && t > T3 ? ease((t - T3 - 0.45 - d.n * STG) / FLY) : 0;
      if (m > 0) { x += (d.tx - d.x) * m; y += (d.ty - d.y) * m - Math.sin(m * 3.1416) * SP * 1.2; rad += (card.tr - rad) * m; }
      if (lit > 0 && lit < 1) ring(x, y, rad + 16 * lit, (1 - lit) * 0.8 * out, G);
      // a signal tag flashes on some of them as the scan finds them
      if (d.tag) {
        var tg = clamp((t - st - 0.1) / 0.25) * (1 - clamp((t - st - 1.7) / 0.4)) * (1 - clamp((t - T2 + 0.35) / 0.3));
        if (tg > 0.01) {
          ctx.font = '600 ' + (W < 560 ? 11 : 12) + 'px ' + FONT; var tw = ctx.measureText(d.tag).width + 18, th = 22, tx0 = x + SP * 0.7, ty0 = y - th - 4;
          if (tx0 + tw > W - 6) tx0 = x - SP * 0.7 - tw; if (ty0 < 4) ty0 = y + 8;
          rr(tx0, ty0, tw, th, 11); ctx.fillStyle = 'rgba(22,24,28,' + 0.95 * tg + ')'; ctx.fill(); ctx.strokeStyle = 'rgba(' + G + ',' + 0.8 * tg + ')'; ctx.lineWidth = 1; ctx.stroke();
          ctx.fillStyle = 'rgba(' + INK + ',' + tg + ')'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(d.tag, tx0 + 9, ty0 + th / 2 + 1);
        }
      }
      // two checks: each pass adds a ring, each fail turns amber, gets a cross and drops out
      var keep = (1 - m) * out;
      if (p1 > 0 && p1 < 1) ring(x, y, rad + 4 + 12 * p1, (1 - p1) * 0.9 * out, d.sel === 3 ? A : INK);
      if (p2 > 0 && p2 < 1 && d.sel !== 3) ring(x, y, rad + 4 + 12 * p2, (1 - p2) * 0.9 * out, d.sel === 2 ? A : INK);
      if (d.sel !== 3 && p1 > 0) ring(x, y, rad + 3.2, 0.75 * p1 * (1 - gone) * keep, d.sel === 2 && p2 > 0 ? A : G, 1.4);
      if (d.sel === 1 && p2 > 0) ring(x, y, rad + 6.6, 0.75 * p2 * keep, G, 1.4);
      if (bad > 0) mark(x, y, SP * 0.95 * pop(bad), (1 - gone) * out, A, true);
      // the three roles to reach on each account, each confirmed; they fold into the account as it lands
      if (d.sel === 1 && t > TP) {
        for (q = 0; q < d.pc; q++) {
          var pp = clamp((t - TP - 0.15 - d.n * 0.03 - q * 0.24) / 0.35); if (pp <= 0) continue;
          var ang = (-90 + (q - (d.pc - 1) / 2) * 52) * 0.017453, dist = SP * 1.05 * (0.3 + 0.7 * pop(pp));
          var px = d.x + Math.cos(ang) * dist, py = d.y + Math.sin(ang) * dist, pr = r0 * 1.55, cf = clamp((t - TP - 0.75 - d.n * 0.03 - q * 0.24) / 0.3);
          if (m > 0) { var hx = d.tx + card.tr * 2.7 + q * card.tr * 2.3, hy = d.ty; px = x + (px - d.x) * (1 - m) + (hx - d.tx) * m; py = y + (py - d.y) * (1 - m) + (hy - d.ty) * m; pr += (card.tr * 0.62 - pr) * m; }
          if (m < 1) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(px, py); ctx.strokeStyle = 'rgba(' + INK + ',' + 0.3 * pp * (1 - m) * out + ')'; ctx.lineWidth = 1; ctx.stroke(); }
          disc(px, py, pr, pp * out * (1 - m), INK);
          ring(px, py, pr + 2.5 * (1 - m * 0.4), cf * 0.9 * out * (1 - m), G, 1.3);
        }
      }
      if (d.sel === 1 && lit > 0) disc(x, y, rad * (2.7 - m * 0.9), 0.13 * lit * out, G);
      disc(x, y, rad * (1 - gone * 0.5), al * out, col);
    }
    if (pass[0] && t > TOPEN - 1.1 && t < TOPEN + 0.3) {
      var pq = clamp((t - TOPEN + 1.1) / 0.5), pq2 = clamp((t - TOPEN + 0.6) / 0.5);
      ring(pass[0].tx, pass[0].ty, card.tr + 3 + 16 * pq, (1 - pq) * outAll, INK, 2); ring(pass[0].tx, pass[0].ty, card.tr + 3 + 16 * pq2, (1 - pq2) * outAll, INK, 2);
    }
    if (acct) {
      var oa = ease((t - TOPEN - 0.15) / 0.5) * outAll;
      acct.style.opacity = oa; acct.style.transform = 'translate(-50%, -50%) scale(' + (0.94 + 0.06 * ease((t - TOPEN - 0.15) / 0.5)) + ')';
      arows.forEach(function (r, i) { var ra = ease((t - TOPEN - 0.75 - i * 0.8) / 0.5); r.style.opacity = ra; r.style.transform = 'translateY(' + (1 - ra) * 10 + 'px)'; });
    }
  };
  var raf = null, t0 = 0, on = false;
  var tick = function (now) { if (!on) return; draw(((now - t0) / 1000) % TEND); raf = requestAnimationFrame(tick); };
  var start = function () { if (on) return; on = true; t0 = performance.now(); raf = requestAnimationFrame(tick); };
  var stop = function () { on = false; if (raf) cancelAnimationFrame(raf); };
  build();
  window.__scanDraw = function (t) { stop(); draw(t); }; window.__scanEnd = TEND;
  if (calm || !('IntersectionObserver' in window)) { draw(TFADE - 0.1); }
  else new IntersectionObserver(function (es) { if (es[0].isIntersecting) start(); else stop(); }, { threshold: 0.25 }).observe(cv);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (calm) draw(TFADE - 0.1); });
  var bw = innerWidth; window.addEventListener('resize', function () { if (innerWidth === bw) return; bw = innerWidth; build(); if (calm) draw(TFADE - 0.1); });
})();
