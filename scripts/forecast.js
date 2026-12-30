// Illustrative booking curve: bookings so far, and a forecast whose range narrows near departure.
(function () {
  var svg = document.getElementById('plot'), slider = document.getElementById('days'), out = document.getElementById('readout');
  var L = 56, R = 548, T = 14, B = 286, MAX = 90, FINAL = 84;
  var x = function (d) { return L + (MAX - d) / MAX * (R - L); };
  var y = function (v) { return B - v / 100 * (B - T); };
  // share of seats sold with d days to go (made-up shape with a little noise)
  function sold(d) {
    var t = (MAX - d) / MAX;
    var wobble = 2.2 * Math.sin(t * 17) * t * (1 - t) * 2;
    return FINAL * Math.pow(t, 1.9) + 4 * (1 - t) + wobble;
  }
  // half-width of the forecast range for the final day, seen from d days out
  function margin(d) { return 27 * Math.pow(d / MAX, 0.8); }
  function centre(d) { return FINAL - 9 * (d / MAX) * Math.cos(d / 11); }
  function path(from, to, f) {
    var p = [], n = 40, i, d;
    for (i = 0; i <= n; i++) { d = from + (to - from) * i / n; p.push(x(d).toFixed(1) + ' ' + y(Math.min(100, f(d))).toFixed(1)); }
    return p.join(' L');
  }
  function draw() {
    var now = +slider.value, s0 = sold(now), c = centre(now), m = margin(now);
    var ahead = function (end) { return function (d) {
      var base = sold(0) - s0, k = base ? (sold(d) - s0) / base : 1;
      return s0 + (end - s0) * k; }; };
    var hi = Math.min(100, c + m), lo = Math.max(s0, c - m), h = '';
    [0, 50, 100].forEach(function (v) {
      h += '<line x1="' + L + '" x2="' + R + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#c5d3cf"/>' +
           '<text x="' + (L - 8) + '" y="' + (y(v) + 5) + '" text-anchor="end">' + v + '%</text>'; });
    [90, 60, 30, 0].forEach(function (d) {
      h += '<text x="' + x(d) + '" y="' + (B + 24) + '" text-anchor="' + (d === 90 ? 'start' : d === 0 ? 'end' : 'middle') + '">' +
           (d === 0 ? 'Departure' : d + ' days') + '</text>'; });
    if (now > 0) {
      h += '<path d="M' + path(now, 0, ahead(hi)) + ' L' + path(0, now, ahead(lo)) + 'Z" fill="#a9d6d0" fill-opacity=".6"/>' +
           '<path d="M' + path(now, 0, ahead(c)) + '" fill="none" stroke="#0e3b34" stroke-width="2.5" stroke-dasharray="7 6"/>';
    }
    if (now < MAX) h += '<path d="M' + path(MAX, now, sold) + '" fill="none" stroke="#0e3b34" stroke-width="3.5" stroke-linecap="round"/>';
    h += '<line x1="' + x(now) + '" x2="' + x(now) + '" y1="' + T + '" y2="' + B + '" stroke="#4b625d"/>' +
         '<circle cx="' + x(now) + '" cy="' + y(s0) + '" r="7" fill="#f4b31b" stroke="#0e3b34" stroke-width="2"/>';
    svg.innerHTML = h;
    out.textContent = now === 0 ? 'At departure: occupancy closes at ' + Math.round(s0) + '%.'
      : now + (now === 1 ? ' day' : ' days') + ' before departure: ' + Math.round(s0) + '% of seats booked. Expected final occupancy between ' + Math.round(lo) + '% and ' + Math.round(hi) + '%.';
  }
  slider.addEventListener('input', draw);
  draw();
})();
