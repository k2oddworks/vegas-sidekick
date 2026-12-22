// Use the same GA4 property as components/header.js. No production hits from local previews.
function trackPreview(event, fields={}) {
  window.gtag?.('event', event, {show_slug:window.seatSampleShow?.slug||'carrot-top', preview_version:'beta', ...fields})
}
if (['vegassidekick.com','www.vegassidekick.com'].includes(location.hostname)) {
  window.dataLayer = window.dataLayer || []
  window.gtag = window.gtag || function(){window.dataLayer.push(arguments)}
  window.gtag('js',new Date())
  window.gtag('config','G-BM6QGF7B4Y')
  const tag=document.createElement('script')
  tag.async=true
  tag.src='https://www.googletagmanager.com/gtag/js?id=G-BM6QGF7B4Y'
  document.head.append(tag)
  trackPreview('seat_preview_open')
}
