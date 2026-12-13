/* First Dial site analytics: PostHog (EU), set up without cookies. Nothing is stored on the visitor's device.
   Counts page views and five actions. No session recording, no automatic click capture, no visitor profiles.
   With no project key set, this file does nothing. */
(function () {
  var KEY = 'phc_D2ESrm6WoATUzmoiNf544WsBwJwUkwHVDxzLpkNmcsse'; // PostHog project key (public, starts phc_). Empty = analytics off.
  var q = [];
  window.fdTrack = function (name, props, now) { q.push([name, props || {}, now]); flush(); };
  function flush() {
    if (!window.posthog || !window.posthog.capture || !KEY) return;
    while (q.length) { var e = q.shift(); window.posthog.capture(e[0], e[1], e[2] ? { send_instantly: true, transport: 'sendBeacon' } : undefined); }
  }
  if (!KEY) return;
  if (!/(^|\.)firstdial\.co\.uk$/.test(location.hostname)) return; // live site only: previews and local copies are not counted
  if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures getActiveMatchingSurveys getSurveys getNextSurveyStep onSessionId".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  window.posthog.init(KEY, {
    api_host: 'https://eu.i.posthog.com',
    persistence: 'memory',
    person_profiles: 'identified_only',
    autocapture: false,
    capture_pageview: true,
    capture_pageleave: true,
    disable_session_recording: true,
    disable_surveys: true,
    capture_performance: false,
    capture_heatmaps: false,
    capture_dead_clicks: false,
    capture_exceptions: false,
    advanced_disable_feature_flags: true,
    loaded: function () { flush(); }
  });
  flush();
  if (/^\/pricing(\.html)?$/.test(location.pathname)) window.fdTrack('pricing_viewed');
})();
