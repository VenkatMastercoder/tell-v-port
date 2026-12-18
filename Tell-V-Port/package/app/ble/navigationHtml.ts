/**
 * The page shown in the navigation WebView: Leaflet map + nav-engine (IIFE bundle, global NavEngine).
 *
 * React Native -> page (injectJavaScript):
 *   window.tvp.start({ geojson, kioskId, destination, accessible, calibration, simulate })
 *   window.tvp.scan({ t, readings })            one BLE scan window (real mode)
 *   window.tvp.calibration(calibration)        newer kiosk calibration from the backend
 *   window.tvp.skipHandoff()
 * page -> React Native (postMessage JSON):
 *   { type: "ready" } | { type: "started", distance, instructions } | { type: "update", ...SessionUpdate }
 *   { type: "error", message }
 */
import NAV_ENGINE_BUNDLE from "./navEngineBundle";

const PAGE_SCRIPT = `
(function () {
  var post = function (m) { window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(m)); };
  var map = L.map('map', { zoomControl: false });
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 21, maxNativeZoom: 19 }).addTo(map);
  var session = null, routeLayer = null, me = null, halo = null, simTimer = null, follow = true;
  map.on('dragstart', function () { follow = false; });

  function drawRoute() {
    if (routeLayer) map.removeLayer(routeLayer);
    routeLayer = L.geoJSON(session.routeGeoJSON(), {
      style: function (f) { return f.properties.level >= 1 ? { color: '#ea580c', weight: 7, dashArray: '10 8' } : { color: '#1d4ed8', weight: 7 }; }
    }).addTo(map);
  }

  function show(u) {
    var ll = [u.lat, u.lng];
    if (!me) {
      halo = L.circle(ll, { radius: u.spread, color: '#2563eb', weight: 1, fillOpacity: 0.12 }).addTo(map);
      me = L.circleMarker(ll, { radius: 8, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }).addTo(map);
    } else { me.setLatLng(ll); halo.setLatLng(ll); halo.setRadius(Math.max(2, u.spread)); }
    if (follow) map.panTo(ll, { animate: true });
    if (u.rerouted) drawRoute();
    post(Object.assign({ type: 'update' }, u));
  }

  // ---- simulated walk (demo without beacons): walks the planned route, synthesises RSSI ----
  function simulate(s) {
    var NE = NavEngine, g = s.graph, rng = new NE.Rng(42);
    var model = new NE.RadioModel(NE.DEFAULT_PATH_LOSS, NE.NO_CALIBRATION);
    var route = s.route, t = 0, d = 0, bias = 6;
    function posAt(dist) {
      var c = route.cum, p = route.points, k = 0;
      while (k + 1 < c.length - 1 && c[k + 1] < dist) k++;
      var u = Math.min(1, Math.max(0, (dist - c[k]) / Math.max(1e-9, c[k + 1] - c[k])));
      return { x: p[k].x + u * (p[k + 1].x - p[k].x), y: p[k].y + u * (p[k + 1].y - p[k].y), level: u < 0.5 ? p[k].level : p[k + 1].level };
    }
    simTimer = setInterval(function () {
      t += 1;
      if (t > 5) d = Math.min(route.distance, d + 1.2);
      var p = posAt(d), readings = [];
      g.beacons.forEach(function (b) {
        var r = model.expected(b, p.x, p.y, Math.round(p.level)) + bias + rng.normal(0, 5);
        if (r > -95) readings.push({ id: b.id, rssi: r });
      });
      var u = s.update({ t: t, readings: readings });
      show(u);
      if (u.phase === 'arrived') clearInterval(simTimer);
    }, 1000);
  }

  window.tvp = {
    start: function (o) {
      try {
        if (simTimer) clearInterval(simTimer);
        session = new NavEngine.NavigationSession(o.geojson, {
          kioskId: o.kioskId, destination: o.destination, accessible: !!o.accessible, calibration: o.calibration || undefined
        });
        var k = session.kiosk, ll = session.graph.frame.toLngLat(k.x, k.y);
        map.setView([ll[1], ll[0]], 19);
        drawRoute();
        L.marker([ll[1], ll[0]]).addTo(map).bindPopup(k.name);
        post({ type: 'started', destination: session.destinationName, distance: session.route.distance, eta: session.route.time,
               instructions: session.route.instructions.map(function (i) { return i.text; }) });
        if (o.simulate) simulate(session);
      } catch (e) { post({ type: 'error', message: String(e && e.message || e) }); }
    },
    scan: function (w) { if (session) try { show(session.update(w)); } catch (e) { post({ type: 'error', message: String(e) }); } },
    calibration: function (c) { if (session) session.setCalibration(c); },
    skipHandoff: function () { if (session) session.skipHandoff(); },
    recenter: function () { follow = true; }
  };
  post({ type: 'ready' });
})();
`;

export const NAVIGATION_HTML = `<!DOCTYPE html>
<html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>html,body,#map{margin:0;height:100%;width:100%}</style>
</head><body><div id="map"></div>
<script>${NAV_ENGINE_BUNDLE}</script>
<script>${PAGE_SCRIPT}</script>
</body></html>`;
