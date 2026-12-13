/* Visitor statistics for the chalet site: Google Analytics 4 + Meta Pixel.
   Fill in the two IDs below. Leave one empty to turn that tool off. */
(function () {
  var GA_ID = '';      // Google Analytics 4 measurement ID, e.g. 'G-ABC123XYZ'
  var PIXEL_ID = '';   // Meta Pixel / dataset ID, digits only, e.g. '1234567890123456'

  if (GA_ID) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', GA_ID);
  }

  if (PIXEL_ID) {
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s)
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID);
    fbq('track', 'PageView');
  }

  function ga(name, params) { if (window.gtag && GA_ID) gtag('event', name, params || {}); }
  function px(name, params, custom) { if (window.fbq && PIXEL_ID) fbq(custom ? 'trackCustom' : 'track', name, params || {}); }

  // Clicks on contact and social links
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/wa\.me|whatsapp/i.test(h)) { ga('contact_whatsapp', { link_url: h.split('?')[0] }); px('Contact', { method: 'whatsapp' }); }
    else if (/^tel:/i.test(h)) { ga('contact_phone'); px('Contact', { method: 'phone' }); }
    else if (/waze\.com|maps\.google|goo\.gl\/maps/i.test(h)) { ga('get_directions'); px('FindLocation'); }
    else if (/instagram\.com|facebook\.com|tiktok\.com/i.test(h)) {
      var net = /instagram/i.test(h) ? 'instagram' : /tiktok/i.test(h) ? 'tiktok' : 'facebook';
      ga('social_click', { network: net }); px('SocialClick', { network: net }, true);
    }
  }, true);

  // Booking request form: counted only when it passes validation and opens WhatsApp
  var _open = window.open;
  window.open = function (url) {
    try {
      var u = String(url || '');
      if (/wa\.me\/\d+\?text=/.test(u) && decodeURIComponent(u).indexOf('حجز') > -1) {
        var n = document.getElementById('nights');
        ga('generate_lead', { form: 'booking', nights: n ? Number(n.value) || undefined : undefined });
        px('Lead', { content_name: 'booking_request' });
      }
    } catch (err) {}
    return _open.apply(window, arguments);
  };
})();
