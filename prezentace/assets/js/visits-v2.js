/* Public aggregate visit count, one random token per tab across all presentation pages.
   No visitor identity, IP, contact information or cookies are stored. */
(async function () {
  var target = document.querySelector('[data-visit-counter]');
  if (!target) return;
  var cs = document.documentElement.lang === 'cs';
  try {
    var script = document.currentScript;
    var configUrl = new URL('visits-config-v2.json', script ? script.src : new URL('/prezentace/assets/js/visits-v2.js', location.href));
    var configResponse = await fetch(configUrl);
    if (!configResponse.ok) throw new Error('Configuration unavailable');
    var config = await configResponse.json();
    var headers = { 'apikey': config.key, 'Content-Type': 'application/json' };
    var token;
    try {
      token = sessionStorage.getItem('sips-presentation-visit-v2');
      if (!token) { token = crypto.randomUUID(); sessionStorage.setItem('sips-presentation-visit-v2', token); }
    } catch (_) { token = null; }
    // Respect tracking preferences: read only when DNT/GPC is requested or storage unavailable.
    var readOnly = navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true || !token;
    var response = await fetch(config.url + (readOnly ? '/rest/v1/presentation_totals?id=eq.1&select=visits' : '/rest/v1/rpc/record_presentation_visit'), {
      method: readOnly ? 'GET' : 'POST', headers: headers,
      ...(readOnly ? {} : { body: JSON.stringify({ visit_token: token }) })
    });
    if (!response.ok) throw new Error('Counter unavailable');
    var data = await response.json();
    var count = readOnly ? data[0] && data[0].visits : data;
    if (!Number.isSafeInteger(count) || count < 0) throw new Error('Invalid total');
    target.textContent = (cs ? 'Návštěvy prezentace: ' : 'Presentation visits: ') + count.toLocaleString(cs ? 'cs-CZ' : 'en-GB');
    target.title = cs ? 'Společný počet návštěv všech jazykových verzí. Nejde o počet unikátních lidí.' : 'Combined visits across both languages. Not a unique-person count.';
    target.hidden = false;
  } catch (_) {
    // Never substitute a fake or browser-local total if the service is unavailable.
    target.hidden = true;
  }
})();
