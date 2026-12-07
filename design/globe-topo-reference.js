// Algorithmes de la maquette du hero (globe en points + carte topographique).
// Référence pour Claude Code : à porter dans scripts/build-topo.mjs et dans le composant Globe.
// - build() : grille de points sur la sphère (terres = polygones simplifiés ; sur le vrai site, utiliser world-atlas + d3-geo),
//             et lignes de niveau par marching squares (à reprendre telles quelles pour topo.svg).
// - renderVals() : projection orthographique, oscillation, arcs depuis Lubumbashi, satellite.

class Component extends DCLogic {
  componentDidMount() {
    this.t0 = Date.now();
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) {
      this.timer = setInterval(() => this.setState({ t: (Date.now() - this.t0) / 1000 }), 60);
    }
  }
  componentWillUnmount() { clearInterval(this.timer); }
  inPoly(lon, lat, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  build() {
    var lands = [
      [[-17,21],[-16,28],[-10,30],[-6,36],[10,37],[11,33],[20,32],[25,32],[32,31],[34,28],[37,22],[39,15],[43,12],[51,12],[48,5],[42,-2],[40,-10],[40,-15],[35,-24],[33,-27],[31,-30],[27,-34],[20,-35],[18,-32],[15,-27],[12,-18],[13,-12],[12,-5],[9,-1],[9,4],[5,6],[-2,5],[-8,4],[-13,8],[-17,14]],
      [[44,-25],[47,-25],[50,-15],[49,-12],[44,-16]],
      [[-10,36],[-9,43],[-2,44],[-5,48],[0,49],[5,53],[8,57],[5,61],[10,64],[16,69],[25,71],[30,70],[40,66],[45,60],[50,50],[40,45],[30,46],[28,41],[23,37],[18,40],[12,44],[8,44],[3,43],[-1,37]],
      [[34,28],[35,32],[36,36],[42,37],[48,30],[56,26],[59,22],[52,16],[45,13],[43,13],[39,20]],
      [[48,30],[45,40],[50,45],[60,50],[80,55],[100,55],[120,50],[135,45],[122,30],[110,20],[100,10],[95,15],[90,22],[80,15],[77,8],[72,20],[67,25],[60,25],[56,26]],
      [[-80,10],[-75,11],[-62,10],[-50,0],[-35,-6],[-39,-15],[-48,-26],[-58,-38],[-65,-55],[-72,-50],[-73,-40],[-71,-20],[-81,-5]],
      [[114,-22],[122,-18],[131,-12],[137,-12],[142,-11],[146,-19],[153,-28],[150,-37],[141,-38],[131,-31],[115,-34]]
    ];
    var pts = [];
    for (var lat = -84; lat <= 84; lat += 3) {
      var n = Math.max(1, Math.round(120 * Math.cos(lat * Math.PI / 180)));
      for (var i = 0; i < n; i++) {
        var lon = -180 + i * 360 / n + (((lat + 84) / 3) % 2 === 0 ? 0 : 180 / n);
        var land = false;
        for (var k = 0; k < lands.length; k++) { if (this.inPoly(lon, lat, lands[k])) { land = true; break; } }
        var p = lat * Math.PI / 180;
        pts.push({ lon: lon, sp: Math.sin(p), cp: Math.cos(p), land: land });
      }
    }
    this._pts = pts;
    var W = 1440, H = 900, s = 12;
    var hills = [[260, 720, 260, 1], [1150, 230, 330, 0.95], [820, 660, 210, 0.55], [140, 140, 190, 0.5], [1330, 820, 230, 0.7], [600, 180, 160, 0.4]];
    var f = function (x, y) {
      var v = 0.06 * Math.sin(x / 95) * Math.cos(y / 72);
      for (var h = 0; h < hills.length; h++) {
        var dx = x - hills[h][0], dy = y - hills[h][1], sg = hills[h][2];
        v += hills[h][3] * Math.exp(-(dx * dx + dy * dy) / (2 * sg * sg));
      }
      return v;
    };
    var cols = W / s + 1, rows = H / s + 1, grid = [];
    for (var r = 0; r < rows; r++) { grid.push([]); for (var c = 0; c < cols; c++) grid[r].push(f(c * s, r * s)); }
    var table = { 1: [['L', 'B']], 2: [['B', 'R']], 3: [['L', 'R']], 4: [['T', 'R']], 5: [['T', 'L'], ['B', 'R']], 6: [['T', 'B']], 7: [['T', 'L']], 8: [['T', 'L']], 9: [['T', 'B']], 10: [['T', 'R'], ['L', 'B']], 11: [['T', 'R']], 12: [['L', 'R']], 13: [['B', 'R']], 14: [['L', 'B']] };
    var contours = [], idx = 0;
    for (var L = 0.06; L < 1.3; L += 0.06) {
      var d = '';
      for (var r2 = 0; r2 < rows - 1; r2++) {
        for (var c2 = 0; c2 < cols - 1; c2++) {
          var a = grid[r2][c2], b = grid[r2][c2 + 1], cc = grid[r2 + 1][c2 + 1], dd = grid[r2 + 1][c2];
          var code = (a > L ? 8 : 0) + (b > L ? 4 : 0) + (cc > L ? 2 : 0) + (dd > L ? 1 : 0);
          var segs = table[code];
          if (!segs) continue;
          var x0 = c2 * s, y0 = r2 * s;
          var P = {
            T: [x0 + (L - a) / (b - a) * s, y0],
            R: [x0 + s, y0 + (L - b) / (cc - b) * s],
            B: [x0 + (L - dd) / (cc - dd) * s, y0 + s],
            L: [x0, y0 + (L - a) / (dd - a) * s]
          };
          for (var q = 0; q < segs.length; q++) {
            var p1 = P[segs[q][0]], p2 = P[segs[q][1]];
            d += 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1) + 'L' + p2[0].toFixed(1) + ' ' + p2[1].toFixed(1);
          }
        }
      }
      var major = idx % 4 === 0;
      contours.push({ d: d, stroke: major ? '#1E2F55' : '#121C33', w: major ? 1.2 : 0.8 });
      idx++;
    }
    this._contours = contours;
  }
  renderVals() {
    if (!this._pts) this.build();
    var accent = this.props.accent ?? '#3B7BFF';
    var copper = this.props.copper ?? '#E39462';
    var t = (this.state && this.state.t) || 0;
    var R = 240, C = 300, rad = Math.PI / 180;
    var lon0 = 24 + 16 * Math.sin(t * 0.18), lat0 = -9 * rad;
    var sl0 = Math.sin(lat0), cl0 = Math.cos(lat0);
    var proj = function (sp, cp, lon) {
      var l = (lon - lon0) * rad;
      return { x: cp * Math.sin(l), y: cl0 * sp - sl0 * cp * Math.cos(l), z: sl0 * sp + cl0 * cp * Math.cos(l) };
    };
    var projLL = function (lat, lon) { var p = lat * rad; return proj(Math.sin(p), Math.cos(p), lon); };
    var dots = [];
    for (var i = 0; i < this._pts.length; i++) {
      var pt = this._pts[i], q = proj(pt.sp, pt.cp, pt.lon);
      if (q.z <= 0.02 || (!pt.land && i % 3)) continue;
      dots.push({
        x: (C + R * q.x).toFixed(1), y: (C - R * q.y).toFixed(1),
        r: pt.land ? (0.8 + 1.2 * q.z).toFixed(2) : (0.6 + 0.6 * q.z).toFixed(2),
        c: pt.land ? '#D6E4FF' : accent,
        o: pt.land ? (0.2 + 0.75 * q.z).toFixed(2) : (0.12 + 0.3 * q.z).toFixed(2)
      });
    }
    var lbs = [-11.66, 27.48];
    var dests = [[-4.32, 15.31], [-26.2, 28.05], [-1.29, 36.82], [48.86, 2.35], [25.2, 55.27], [-10.71, 25.47]];
    var arcs = [], ends = [];
    for (var k = 0; k < dests.length - 1; k++) {
      var dst = dests[k], d = '', pen = false;
      var dist = Math.hypot(dst[0] - lbs[0], dst[1] - lbs[1]);
      for (var st = 0; st <= 32; st++) {
        var s = st / 32;
        var la = lbs[0] + (dst[0] - lbs[0]) * s, lo = lbs[1] + (dst[1] - lbs[1]) * s;
        var h = 1 + 0.2 * Math.sin(Math.PI * s) * Math.min(1, dist / 35);
        var pp = projLL(la, lo);
        if (pp.z > -0.1) { d += (pen ? 'L' : 'M') + (C + R * h * pp.x).toFixed(1) + ' ' + (C - R * h * pp.y).toFixed(1); pen = true; } else { pen = false; }
      }
      if (d) arcs.push({ d: d, delay: (-k * 0.5) + 's' });
      var e = projLL(dst[0], dst[1]);
      if (e.z > 0) ends.push({ x: (C + R * e.x).toFixed(1), y: (C - R * e.y).toFixed(1) });
    }
    var lb = projLL(lbs[0], lbs[1]), kz = projLL(-10.71, 25.47);
    var a = t * 0.35, ox = 330 * Math.cos(a), oy = 74 * Math.sin(a), rot = -20 * rad;
    return {
      accent: accent, copper: copper, topo: this.props.topo ?? true,
      dots: dots, arcs: arcs, ends: ends, contours: this._contours,
      lbx: (C + R * lb.x).toFixed(1), lby: (C - R * lb.y).toFixed(1),
      lbtx: (C + R * lb.x + 58).toFixed(1), lbty: (C - R * lb.y + 30).toFixed(1),
      lblx: (C + R * lb.x + 52).toFixed(1), lbly: (C - R * lb.y + 26).toFixed(1),
      kzx: (C + R * kz.x).toFixed(1), kzy: (C - R * kz.y).toFixed(1),
      satx: (C + ox * Math.cos(rot) - oy * Math.sin(rot)).toFixed(1),
      saty: (C + ox * Math.sin(rot) + oy * Math.cos(rot)).toFixed(1),
      satOp: Math.sin(a) > 0 ? 1 : 0.25
    };
  }
}
