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

  // Sample dates are counted back from today, so an example never looks older than the freshness it promises.
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var ago = function (n) { var d = new Date(); d.setDate(d.getDate() - n); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); };
  [].forEach.call(document.querySelectorAll('[data-ago]'), function (e) { e.textContent = ago(+e.getAttribute('data-ago')); });

  // Hero card: three invented samples and a job-title switch. Nothing plays on its own.
  var picks = build ? [].slice.call(build.querySelectorAll('.pick button')) : [];
  if (picks.length) {
    var src = function (a, n) { return '<span class="src">' + a + ' &middot; ' + ago(n) + '</span>'; };
    var samples = [{
      co: 'Example Software Ltd', sec: 'B2B software &middot; United Kingdom',
      trig: 'Announced its first office in Germany.' + src('Public link', 6),
      ev: 'Eight roles advertised in Berlin, plus a payroll administrator to run payroll in-house.' + src('Second public link', 3),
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
  // Game: find the qualified company. Invented companies. Nothing is stored or sent.
  var gField = document.getElementById('g-field');
  if (gField) {
    var gSectors = ['Hotels', 'Logistics', 'Furniture', 'Publishing', 'Foods', 'Energy', 'Travel', 'Retail', 'Biotech', 'Games', 'Insurance', 'Packaging', 'Telecoms', 'Education', 'Design', 'Freight'];
    var gPlaces = ['Leeds', 'Bristol', 'Glasgow', 'Cardiff', 'Manchester', 'Belfast', 'Reading', 'Norwich'];
    var gFails = [
      ['Company', 'Twelve staff, all in one UK office. Too small for what you sell.'],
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
      ['People', 'No one holds a people, finance or payroll role you could ask for.'],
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
      Evidence: 'Why it matters: one source can be wrong. A second one shows the problem is real.',
      People: 'Why it matters: a reason to call is only useful if it reaches the person who owns the problem.',
      Openers: 'Why it matters: if the change does not tie to what you sell, the call has no first line.'
    };
    var gN = 96, gMax = 10, gSecs = 60;
    var gCard = document.getElementById('g-card'), gEnd = document.getElementById('g-end'), gDials = document.getElementById('g-dials'), gTime = document.getElementById('g-time'), gHint = document.getElementById('g-hint');
    var gLeft, gT, gTimer, gOver, gWinAt, gOrder, gUsed, gHit;
    var gShuffle = function (a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; };
    var gFinish = function () {
      gOver = true; clearInterval(gTimer); gField.classList.add('over');
      [].forEach.call(gField.children, function (b, n) { if (gWinAt.indexOf(n) > -1 && !b.classList.contains('hit')) b.classList.add('was'); b.disabled = true; });
      var used = gMax - gLeft, f = gHit.length, why = gT <= 0 ? 'Out of time.' : 'Out of dials.';
      document.getElementById('g-end-h').innerHTML = f === 3 ? 'All three, in ' + used + ' dials.' : f ? why + ' You found ' + f + ' of 3.' : why + ' No reason to call.';
      document.getElementById('g-end-p').innerHTML = f === 3
        ? 'Well played, and lucky. Now find 30 of them a month, for every campaign, and check each one against a second source first. Or let us do it: every account in an RQL drop has already passed all five tests.'
        : f ? 'Well played. The rest are in green. Now find 30 a month, for every campaign, and check each one against a second source first. Or let us do it: every account in an RQL drop has already passed all five tests.'
        : 'The three in green had a reason to take your call this week. On a list they look like all the others. Every account in an RQL drop is a green one: it has already passed all five tests.';
      gHint.textContent = f === 3 ? 'You found all three.' : 'The ones you missed are in green.';
      var miss = gWins.filter(function (W, k) { return gHit.indexOf(k) < 0; });
      document.getElementById('g-missed').innerHTML = !miss.length ? '' : '<p class="g-missed-h">' + (miss.length === 1 ? 'The one you missed, and why it was worth a call this week' : 'The ' + (miss.length === 2 ? 'two' : 'three') + ' you missed, and why each was worth a call this week') + '</p>' + miss.map(function (W) { return '<div class="g-miss"><h3>' + W[0] + '</h3><dl><dt>What changed</dt><dd>' + W[2] + '</dd><dt>Why it matters now</dt><dd>' + W[6] + '</dd><dt>Opener</dt><dd>&ldquo;' + W[5] + '&rdquo;</dd></dl></div>'; }).join('');
      gEnd.hidden = false;
    };
    var gDial = function (n, b) {
      if (gOver || b.classList.contains('dead') || b.classList.contains('hit')) return;
      if (!gTimer) gTimer = setInterval(function () { gT--; gTime.textContent = Math.max(0, gT); if (gT <= 0) gFinish(); }, 1000);
      gLeft--; gDials.textContent = gLeft;
      [].forEach.call(gField.querySelectorAll('.now'), function (o) { o.classList.remove('now'); });
      var w = gWinAt.indexOf(n);
      if (w > -1) {
        var W = gWins[w]; b.classList.add('hit');
        gCard.className = 'g-card ok';
        gCard.innerHTML = '<small>Dial ' + (gMax - gLeft) + ' of ' + gMax + '</small><h3>' + W[0] + '</h3><p class="g-sec">' + W[1] + '</p><p class="g-why"><b>Passes all five</b>A reason to call this week.</p><dl><dt>Trigger</dt><dd>' + W[2] + '</dd><dt>Evidence</dt><dd>' + W[3] + '</dd><dt>Why now</dt><dd>' + W[6] + '</dd><dt>Ask for</dt><dd>' + W[4] + '</dd><dt>Opener</dt><dd>&ldquo;' + W[5] + '&rdquo;</dd></dl>';
        gHit.push(w); gHint.textContent = gHit.length === 3 ? '' : 'Found one. ' + (3 - gHit.length) + ' still to find.';
        if (gHit.length === 3 || gLeft <= 0) gFinish(); return;
      }
      var F = gFails[gOrder[gUsed % gOrder.length]]; gUsed++;
      b.classList.add('dead', 'now'); b.setAttribute('aria-label', 'Dialled. Failed the ' + F[0] + ' test.');
      gCard.className = 'g-card';
      gCard.innerHTML = '<small>Dial ' + (gMax - gLeft) + ' of ' + gMax + '</small><h3>Example ' + gSectors[n % gSectors.length] + ' Ltd</h3><p class="g-sec">' + gPlaces[(n * 7) % gPlaces.length] + '</p><p class="g-why"><b>Fails: ' + F[0] + '</b>' + F[1] + '</p><p class="g-matter">' + gWhy[F[0]] + '</p>';
      gHint.textContent = 'No reason to call. Try another.';
      if (gLeft <= 0) gFinish();
    };
    var gStart = function () {
      clearInterval(gTimer); gTimer = null; gOver = false; gLeft = gMax; gT = gSecs; gUsed = 0; gHit = [];
      gOrder = gShuffle(gFails.map(function (f, n) { return n; }));
      gWinAt = gShuffle(Array.apply(null, Array(gN)).map(function (x, n) { return n; })).slice(0, 3);
      gShuffle(gWins);
      gDials.textContent = gLeft; gTime.textContent = gT; gHint.textContent = 'Pick a company to dial it.';
      gEnd.hidden = true; gField.classList.remove('over'); gField.innerHTML = '';
      gCard.className = 'g-card'; gCard.innerHTML = '<p class="g-wait">Every dot is a company on your list. They all look the same. That is the problem.</p>';
      for (var n = 0; n < gN; n++) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Company ' + (n + 1) + ', not dialled'); b.innerHTML = '<i></i>'; (function (n, b) { b.addEventListener('click', function () { gDial(n, b); }); })(n, b); gField.appendChild(b); }
    };
    document.getElementById('g-again').addEventListener('click', function () { gStart(); gField.scrollIntoView({ block: 'center' }); });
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
    trial: ['Ask about a <span class="signal">trial batch.</span>', 'Tell us about the campaign. We reply within one working day, and we test your brief before anything is paid. Sending this form commits you to nothing.', 'Trial batch enquiry', 'Enquiry: trial batch, 15 accounts, \u00a3375'],
    monthly: ['Start a <span class="signal">monthly campaign.</span>', 'Tell us about the campaign. We reply within one working day, and we test your brief before your first month starts. Sending this form commits you to nothing.', 'Monthly enquiry', 'Enquiry: monthly, 30 accounts, \u00a3750 a month'],
    quarterly: ['Ask about <span class="signal">quarterly.</span>', 'Tell us about the campaign. We reply within one working day, and we test your brief before your first month starts. Sending this form commits you to nothing.', 'Quarterly enquiry', 'Enquiry: quarterly, 30 accounts, \u00a3675 a month']
  };
  var wantH = document.getElementById('want-h'), wantP = document.getElementById('want-p');
  var want = function () { var c = f.querySelector('input[name=want]:checked'); return c && WANT[c.value] ? c.value : 'sample'; };
  var showWant = function () { var w = WANT[want()]; if (wantH) wantH.innerHTML = w[0]; if (wantP) wantP.textContent = w[1]; };
  var m = /[?&]plan=(trial|monthly|quarterly)\b/.exec(window.location.search);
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
  document.addEventListener('click', function () { if (touch) rest(); });
})();
