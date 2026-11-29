/* ahrdn.com analytics (GA4). Your Measurement ID goes on the GA_ID line, nowhere else. */
(function () {
  var GA_ID = 'G-ZXVL0GJE7Y';

  /* Only count visits on the live site, and only once a real ID is in place. */
  var host = location.hostname;
  if (host !== 'ahrdn.com' && host !== 'www.ahrdn.com') return;
  if (GA_ID === 'G-XXXXXXXXXX' || !/^G-[A-Z0-9]+$/.test(GA_ID)) return;

  /* Leave out your own visits: open ahrdn.com/?notrack once in each browser you use.
     ahrdn.com/?track turns counting back on in that browser. */
  try {
    var q = location.search;
    if (/[?&]notrack\b/.test(q)) localStorage.setItem('ahrdn-notrack', '1');
    if (/[?&]track\b/.test(q)) localStorage.removeItem('ahrdn-notrack');
    if (localStorage.getItem('ahrdn-notrack') === '1') return;
  } catch (e) {}

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID);

  /* Contact clicks: email and LinkedIn links send one event, contact_click,
     with method = email | linkedin. Mark contact_click as a key event in GA4. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var method = /^mailto:/i.test(href) ? 'email' : (/linkedin\.com/i.test(href) ? 'linkedin' : null);
    if (method) gtag('event', 'contact_click', { method: method, link_url: href });
  });
})();
