(() => {
  'use strict';
  const endpoint = 'https://n8n.icodescottsdale.com/webhook-test/landing-page-analytics';
  // Test mode: only explicitly opted-in test visits send events.
  const params = new URLSearchParams(location.search);
  if (params.get('analytics_test') !== '1') return;
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const id = () => crypto.randomUUID();
  const sessionId = id(); // In memory only; resets on reload.
  const started = performance.now();
  let referrer = '';
  try { referrer = new URL(document.referrer).origin; } catch {}
  const ua = navigator.userAgent;
  const device = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1) ? 'Tablet' : /Mobile|iPhone|Android/i.test(ua) ? 'Mobile' : 'Desktop';
  function send(eventType, campus = '', linkType = '', duration = 0) {
    const payload = {
      event_id: id(), event_type: eventType, visitor_id: '',
      session_id: sessionId, page_path: location.pathname,
      campus, link_type: linkType, referrer, device_type: device,
      utm_source: (params.get('utm_source') || '').slice(0, 200),
      utm_medium: (params.get('utm_medium') || '').slice(0, 200),
      utm_campaign: (params.get('utm_campaign') || '').slice(0, 200),
      duration_seconds: duration
    };
    // URL-encoded POST avoids JSON CORS preflight and n8n parses body fields.
    fetch(endpoint, {method: 'POST', body: new URLSearchParams(payload),
      credentials: 'omit', keepalive: true}).then(response => {
      if (!response.ok) console.warn('Analytics test HTTP status:', response.status);
    }).catch(() => console.warn('Analytics test request failed. Check webhook listener and CORS.'));
  }
  send('page_view');
  function trackClick(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target.closest('a.campus, .dropdown a');
    if (!link) return;
    const url = new URL(link.href);
    if (url.hostname !== 'icodeschool.com') return;
    const campus = url.pathname.startsWith('/scottsdale/') ? 'Scottsdale' : url.pathname.startsWith('/peoria-az/') ? 'Peoria' : '';
    if (!campus) return;
    const type = link.matches('.campus') ? 'Camps' : ({'Home':'Home','Free Assessment':'Assessment','Contact Us':'Contact'})[link.textContent.trim()];
    if (type) send(type === 'Camps' ? 'campus_click' : 'navigation_click', campus, type);
  }
  document.addEventListener('click', trackClick);
  document.addEventListener('auxclick', trackClick);
  let ended = false;
  window.addEventListener('pagehide', () => {
    if (ended) return;
    ended = true;
    send('engagement', '', '', Math.round((performance.now() - started) / 1000));
  });
})();
