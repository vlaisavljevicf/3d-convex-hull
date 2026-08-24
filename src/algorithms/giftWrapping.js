<<<<<<< HEAD
﻿import {
  orient3D,
  sub,
  dot,
  cross,
  norm,
  findInitialTetrahedron,
  adaptiveOrientEps,
  computeScale,
} from "../utils/geometry";
=======
﻿import { orient3D } from "../utils/geometry";
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e

function dirEdgeKey(u, v) {
  return `${u},${v}`;
}

function faceKey(f) {
  return [...f].sort((a, b) => a - b).join(",");
}

<<<<<<< HEAD
function hullVertsFromFaces(faces) {
  const s = new Set();
  faces.forEach((f) => f.forEach((v) => s.add(v)));
  return [...s];
}

// Pivot oko usmjerene ivice (u->v): traži w takvo da su sve ostale tačke
// na negativnoj strani ravni (u, v, w). Standardna ekstremna pretraga -
// ispravna i dovoljna za sve NEDEGENERISANE slučajeve (kada je pronađena
// potporna ploha jedinstven trougao). Tolerancija eps se prosljeđuje
// spolja (zavisi od skale ulaznih tačaka - vidi adaptiveOrientEps).
function pivotAroundEdge(pts, u, v, eps) {
=======
// Pivot oko usmjerene ivice (u->v): traži w takvo da su sve ostale tačke
// na negativnoj strani ravni (u, v, w).
function pivotAroundEdge(pts, u, v) {
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
  const n = pts.length;
  let w = -1;

  for (let i = 0; i < n; i++) {
    if (i === u || i === v) {
      continue;
    }
    if (w === -1) {
      w = i;
      continue;
    }
<<<<<<< HEAD
    if (orient3D(pts[u], pts[v], pts[w], pts[i]) > eps) {
=======
    if (orient3D(pts[u], pts[v], pts[w], pts[i]) > 0) {
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
      w = i;
    }
  }

  return w;
}

<<<<<<< HEAD
// Nakon što je pronađena potporna ravan (u, v, w) pivotiranjem, provjerava
// se da li postoje DODATNE tačke tačno (u granicama epsilon tolerancije) na
// toj istoj ravni. Ako postoje, radi se o RAVNOM POLIGONALNOM LICU (npr.
// kvadratno lice kocke) sastavljenom od više od tri tjemena, a ne o
// jednostavnom trouglu. U tom slučaju se standardni pivot NE MOŽE koristiti
// da pronađe "drugi trougao" tog istog ravnog lica, jer bilo koja tačka
// izvan te ravni (a takva uvijek postoji, zbog konveksnosti omotača) strogo
// pobjeđuje u poređenju orijentacije i preusmjerava pivot na susjednu,
// nekoplanarnu plohu - potpuno zaobilazeći unutrašnju dijagonalu ravnog
// lica. Zato se ravna lica moraju eksplicitno detektovati i triangulisati
// kao cjelina ("fan" triangulacija iz jednog tjemena), umjesto oslanjanja
// na pojedinačno pivotiranje ivica po ivicu.
function findCoplanarClusterPoints(pts, u, v, w, eps) {
  const cluster = [];
  for (let i = 0; i < pts.length; i++) {
    if (i === u || i === v || i === w) {
      continue;
    }
    if (Math.abs(orient3D(pts[u], pts[v], pts[w], pts[i])) <= eps) {
      cluster.push(i);
    }
  }
  return cluster;
}

// Od svih (skoro) koplanarnih tačaka jednog ravnog lica, izdvaja samo one
// koje su STVARNO tjemena tog lica (tj. ekstremne tačke 2D konveksnog
// omotača projekcije na zajedničku ravan) - vidi Teoremu o ekstremnim
// tačkama (poglavlje 2): tačka koja leži unutar ili na duži između dvije
// druge tačke NIJE ekstremna i ne smije postati tjeme trougla. Bez ovog
// koraka, tačke poput centra lica ili sredine ivice (koje mogu slučajno biti
// dio ulaznog skupa) bile bi pogrešno uključene u triangulaciju.
function convexHullOfCoplanarPoints(pts, indices, normal, eps2D) {
  const centroid = indices
    .reduce(
      (acc, idx) => [
        acc[0] + pts[idx][0],
        acc[1] + pts[idx][1],
        acc[2] + pts[idx][2],
      ],
      [0, 0, 0]
    )
    .map((s) => s / indices.length);

  let basis1 = norm(sub(pts[indices[0]], centroid));
  if (dot(basis1, basis1) < 1e-12 && indices.length > 1) {
    basis1 = norm(sub(pts[indices[1]], centroid));
  }
  const nHat = norm(normal);
  const basis2 = cross(nHat, basis1);

  const pts2D = new Map();
  for (const idx of indices) {
    const diff = sub(pts[idx], centroid);
    pts2D.set(idx, [dot(diff, basis1), dot(diff, basis2)]);
  }

  function orient2Dlocal(a, b, c) {
    const [ax, ay] = pts2D.get(a);
    const [bx, by] = pts2D.get(b);
    const [cx, cy] = pts2D.get(c);
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  }
  const HULL2D_EPS = eps2D;

  // Jarvis march (gift wrapping) u 2D - vraća samo tjemena konveksnog
  // omotača projektovanog skupa, u CCW poretku.
  let start = indices[0];
  for (const idx of indices) {
    const [x, y] = pts2D.get(idx);
    const [sx, sy] = pts2D.get(start);
    if (x < sx || (x === sx && y < sy)) {
      start = idx;
    }
  }

  const hull = [start];
  let current = start;
  do {
    let next = indices.find((idx) => idx !== current);
    for (const idx of indices) {
      if (idx === current) {
        continue;
      }
      const o = orient2Dlocal(current, next, idx);
      if (o < -HULL2D_EPS) {
        next = idx;
      } else if (Math.abs(o) <= HULL2D_EPS) {
        // Kolinearne tačke (idx leži na pravoj current-next) - zadrži DALJU
        // tačku od current, da bliža (unutrašnja) tačka ne uđe u omotač,
        // konzistentno sa Teoremom o ekstremnim tačkama.
        const [cx0, cy0] = pts2D.get(current);
        const dNext = Math.hypot(pts2D.get(next)[0] - cx0, pts2D.get(next)[1] - cy0);
        const dIdx = Math.hypot(pts2D.get(idx)[0] - cx0, pts2D.get(idx)[1] - cy0);
        if (dIdx > dNext) {
          next = idx;
        }
      }
    }
    if (next === start) {
      break;
    }
    hull.push(next);
    current = next;
  } while (hull.length <= indices.length);

  return hull;
}

function findExtremePointIndex(pts) {
  let best = 0;
  for (let i = 1; i < pts.length; i++) {
    const [x, y, z] = pts[i];
    const [bx, by, bz] = pts[best];
    if (
      x < bx ||
      (x === bx && y < by) ||
      (x === bx && y === by && z < bz)
    ) {
      best = i;
    }
  }
  return best;
}

// 2D orijentacija (samo x,y komponente) - identična po konvenciji
// funkciji orient(A,B,C) iz 2D dijela rada (Definicija 2.18 / eq:orient_2d).
function orient2D(ax, ay, bx, by, cx, cy) {
  return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

// Pronalazi PRAVU početnu ivicu omotača (p0, p1), gdje je p0 ekstremna
// tačka (min x). Vidi Algoritam PronadjiPocetnuIvicu u radu.
function findInitialHullEdge(pts) {
  const p0 = findExtremePointIndex(pts);
  const n = pts.length;
  let p1 = -1;

  for (let i = 0; i < n; i++) {
    if (i === p0) {
      continue;
    }
    if (p1 === -1) {
      p1 = i;
      continue;
    }
    const o = orient2D(
      pts[p0][0], pts[p0][1],
      pts[p1][0], pts[p1][1],
      pts[i][0], pts[i][1]
    );
    if (o < 0) {
      p1 = i;
    }
  }

  return [p0, p1];
}

=======
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
export function computeGiftWrappingSteps(points) {
  const pts = points;
  const n = pts.length;
  const steps = [];

  if (n < 4) {
    steps.push({
      desc: "Premalo tacaka - potrebno je minimum 4.",
      faces: [],
      visibleFaces: [],
      horizonEdges: [],
      activePoint: null,
      hullVerts: [],
    });
    return steps;
  }

  steps.push({
<<<<<<< HEAD
    desc: "Gift Wrapping (Jarvis March 3D): trazimo ekstremnu tacku i pocetnu ivicu omotaca.",
=======
    desc: "Gift Wrapping (Jarvis March 3D): trazimo pocetne tacke za tetraedar.",
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
    faces: [],
    visibleFaces: [],
    horizonEdges: [],
    activePoint: null,
    hullVerts: [],
  });

<<<<<<< HEAD
  // Tolerancije zavisne od skale ulaznih tacaka (dijagonale bounding-boxa),
  // umjesto fiksnog apsolutnog epsilona koji nije podjednako prikladan za
  // koordinate reda 10^-6, 1 i 10^6 (vidi sekciju o numerickoj robustnosti).
  // orient3D ima dimenziju zapremine (skalira sa L^3), dok se 2D provjere
  // unutar zajednicke ravni (konveksni omotac koplanarnog lica) skaliraju
  // sa L^2.
  const RELFACTOR = 1e-9;
  const scale = computeScale(pts);
  const EPS = adaptiveOrientEps(pts, RELFACTOR);
  const EPS_2D = RELFACTOR * scale * scale;

  // Provjera degenerisanog slucaja (sve tacke koplanarne, kolinearne ili
  // identicne) u O(n) vremenu - vidi findInitialTetrahedron.
  const degenCheck = findInitialTetrahedron(pts, RELFACTOR);
  if (degenCheck.degenerate) {
    const reasonText = {
      identical: "sve tacke su medjusobno identicne (ili skoro identicne)",
      collinear: "sve tacke su kolinearne",
      coplanar: "sve tacke su koplanarne",
    }[degenCheck.reason];
    steps.push({
      desc: `Nije moguce formirati 3D konveksni omotac - ${reasonText}.`,
=======
  const EPS = 1e-9;
  let a = 0, b = 1, c = 2, d = 3;
  let foundInitial = false;

  outer: for (a = 0; a < n - 3; a++) {
    for (b = a + 1; b < n - 2; b++) {
      for (c = b + 1; c < n - 1; c++) {
        for (d = c + 1; d < n; d++) {
          if (Math.abs(orient3D(pts[a], pts[b], pts[c], pts[d])) > EPS) {
            foundInitial = true;
            break outer;
          }
        }
      }
    }
  }

  if (!foundInitial) {
    steps.push({
      desc: "Sve tacke su koplanarne - nije moguce formirati 3D konveksni omotac.",
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
      faces: [],
      visibleFaces: [],
      horizonEdges: [],
      activePoint: null,
      hullVerts: [],
      done: true,
    });
    return steps;
  }

<<<<<<< HEAD
  // Unutrašnja referentna tačka - centroid SVIH ulaznih tačaka.
  const interior = pts
    .reduce(
      (acc, p) => [acc[0] + p[0], acc[1] + p[1], acc[2] + p[2]],
      [0, 0, 0]
    )
    .map((s) => s / n);

  // Pronađi PRAVU početnu ivicu omotača i pivotiranjem treće tjeme.
  const [p0, p1Raw] = findInitialHullEdge(pts);
  const p2 = pivotAroundEdge(pts, p0, p1Raw, EPS);

  function orijPloha(u, v, w, ref) {
    if (orient3D(pts[u], pts[v], pts[w], ref) > 0) {
=======
  // Unutrašnja tačka tetraedra — koristi se za orijentaciju ploha prema van
  const interior = [
    (pts[a][0] + pts[b][0] + pts[c][0] + pts[d][0]) / 4,
    (pts[a][1] + pts[b][1] + pts[c][1] + pts[d][1]) / 4,
    (pts[a][2] + pts[b][2] + pts[c][2] + pts[d][2]) / 4,
  ];

  // Orijentiraj plohu tako da normala pokazuje prema van od unutrašnje tačke
  function orientFace(u, v, w) {
    if (orient3D(pts[u], pts[v], pts[w], interior) > 0) {
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
      return [v, u, w];
    }
    return [u, v, w];
  }

<<<<<<< HEAD
  const [su, sv, sw] = orijPloha(p0, p1Raw, p2, interior);

  const faces = [];
  const seenFaceKeys = new Set();
  const processedDirEdges = new Set();
  const edgeQueue = [];
  let lastAddedFaces = [];

  // Obrađuje jednu usmjerenu ivicu: pronalazi potpornu ravan pivotiranjem,
  // detektuje da li je ta ravan dio većeg ravnog poligonalnog lica (više
  // koplanarnih tjemena), te u tom slučaju odmah triangulira CIJELO to lice
  // ("fan" iz jednog tjemena) umjesto dodavanja samo jednog trougla. Sve
  // nove ivice dobijenog trougla ili lepeze dodaju se u red za obradu.
  function processEdge(u, v) {
    if (processedDirEdges.has(dirEdgeKey(u, v))) {
      return;
    }
    processedDirEdges.add(dirEdgeKey(u, v));

    const w = pivotAroundEdge(pts, u, v, EPS);
    if (w === -1) {
      return;
    }
    if (orient3D(pts[u], pts[v], pts[w], interior) > 0) {
      return;
    }

    const cluster = findCoplanarClusterPoints(pts, u, v, w, EPS);

    let polygon;
    if (cluster.length === 0) {
      polygon = [u, v, w];
    } else {
      const normal = cross(sub(pts[v], pts[u]), sub(pts[w], pts[u]));
      const allPts = [u, v, w, ...cluster];
      const hullBoundary = convexHullOfCoplanarPoints(pts, allPts, normal, EPS_2D);
      const uPos = hullBoundary.indexOf(u);
      polygon = [
        ...hullBoundary.slice(uPos),
        ...hullBoundary.slice(0, uPos),
      ];
    }

    const newFacesThisCall = [];
    for (let k = 1; k < polygon.length - 1; k++) {
      const face = [polygon[0], polygon[k], polygon[k + 1]];
      const fk = faceKey(face);
      if (seenFaceKeys.has(fk)) {
        continue;
      }
      seenFaceKeys.add(fk);
      faces.push(face);
      newFacesThisCall.push(face);
    }

    if (newFacesThisCall.length === 0) {
      return;
    }
    lastAddedFaces = newFacesThisCall;

    for (let k = 0; k < polygon.length; k++) {
      const a = polygon[k];
      const b = polygon[(k + 1) % polygon.length];
      processedDirEdges.add(dirEdgeKey(a, b));
    }
    for (let k = 2; k < polygon.length - 1; k++) {
      processedDirEdges.add(dirEdgeKey(polygon[0], polygon[k]));
      processedDirEdges.add(dirEdgeKey(polygon[k], polygon[0]));
    }

    for (let k = 0; k < polygon.length; k++) {
      const a = polygon[k];
      const b = polygon[(k + 1) % polygon.length];
      const reverseKey = dirEdgeKey(b, a);
      if (!processedDirEdges.has(reverseKey)) {
        edgeQueue.push([b, a]);
      }
    }

    steps.push({
      desc:
        newFacesThisCall.length === 1
          ? `Ivica (${u} -> ${v}): pivot pronalazi tacku ${w}. Dodajemo plohu (${polygon[0]}, ${polygon[1]}, ${polygon[2]}).`
          : `Ivica (${u} -> ${v}): otkriveno ravno lice sa ${polygon.length} tjemena. Triangulisano u ${newFacesThisCall.length} ploha (fan iz tacke ${polygon[0]}).`,
      faces: faces.map((f) => [...f]),
      visibleFaces: newFacesThisCall.map((f) => [...f]),
      horizonEdges: [[u, v]],
      activePoint: w,
      hullVerts: hullVertsFromFaces(faces),
      lastFaces: newFacesThisCall.map((f) => [...f]),
    });
  }

  processEdge(su, sv);
  if (faces.length === 0) {
    // Sigurnosna mjera - ne bi se trebalo desiti za validan ulaz.
    processEdge(sv, su);
  }
  for (const f of faces) {
    for (let k = 0; k < 3; k++) {
      const a = f[k];
      const b = f[(k + 1) % 3];
      if (!processedDirEdges.has(dirEdgeKey(b, a))) {
        edgeQueue.push([b, a]);
      }
    }
  }

  steps.push({
    desc: `Ekstremna tacka ${p0} i pocetna ivica omotaca (${p0} -> ${p1Raw}) pronadjene. Pocetna ploha formirana pivotiranjem.`,
    faces: faces.map((f) => [...f]),
    visibleFaces: faces.map((f) => [...f]),
    horizonEdges: [],
    activePoint: null,
    hullVerts: hullVertsFromFaces(faces),
    lastFaces: faces.map((f) => [...f]),
=======
  // Počinjemo s jednom početnom plohom — red će otkriti sve ostale.
  // Ne koristimo cijeli tetraedar kako red ivica ne bi odmah bio zatvoren.
  const seedFace = orientFace(a, b, c);
  const faces = [seedFace];
  const hullVerts = new Set([a, b, c]);
  const seenFaceKeys = new Set([faceKey(seedFace)]);

  // Svaka ploha posjeduje 3 usmjerene ivice; obrnute ivice idu u red.
  const processedDirEdges = new Set();
  const edgeQueue = [];

  const [su, sv, sw] = seedFace;
  processedDirEdges.add(dirEdgeKey(su, sv));
  processedDirEdges.add(dirEdgeKey(sv, sw));
  processedDirEdges.add(dirEdgeKey(sw, su));

    // Obrnute ivice u red — pivot će pronaći susjedne plohe
  edgeQueue.push([sv, su]);
  edgeQueue.push([sw, sv]);
  edgeQueue.push([su, sw]);

  let lastAddedFaces = [seedFace];

  steps.push({
    desc: `Pocetna ploha (${su}, ${sv}, ${sw}) formirana. Pocinjemo Gift Wrapping.`,
    faces: faces.map((f) => [...f]),
    visibleFaces: [seedFace],
    horizonEdges: [],
    activePoint: sw,
    hullVerts: [...hullVerts],
    lastFaces: [[...seedFace]],
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
  });

  const maxIter = n * n * 6 + 500;
  let iter = 0;

  while (edgeQueue.length > 0 && iter < maxIter) {
    iter++;
    const [u, v] = edgeQueue.shift();
<<<<<<< HEAD
    processEdge(u, v);
=======

    if (processedDirEdges.has(dirEdgeKey(u, v))) {
      continue;
    }
    processedDirEdges.add(dirEdgeKey(u, v));

    const w = pivotAroundEdge(pts, u, v);
    if (w === -1) {
      continue;
    }

    // Ploha mora biti okrenuta prema van — unutrašnja tačka mora biti na negativnoj strani
    if (orient3D(pts[u], pts[v], pts[w], interior) > 0) {
      continue;
    }

    const fk = faceKey([u, v, w]);
    if (seenFaceKeys.has(fk)) {
      continue;
    }
    seenFaceKeys.add(fk);

    const newFace = [u, v, w];
    faces.push(newFace);
    lastAddedFaces = [newFace];
    hullVerts.add(u);
    hullVerts.add(v);
    hullVerts.add(w);

    // Označi sve usmjerene ivice nove plohe kao obrađene
    processedDirEdges.add(dirEdgeKey(u, v));
    processedDirEdges.add(dirEdgeKey(v, w));
    processedDirEdges.add(dirEdgeKey(w, u));

    steps.push({
      desc: `Ivica (${u} -> ${v}): pivot pronalazi tacku ${w}. Dodajemo plohu (${u}, ${v}, ${w}).`,
      faces: faces.map((f) => [...f]),
      visibleFaces: [newFace],
      horizonEdges: [[u, v]],
      activePoint: w,
      hullVerts: [...hullVerts],
      lastFaces: [[...newFace]],
    });

    // Dodaj obrnute ivice u red za daljnje otkrivanje
    for (const [p, q] of [[v, u], [w, v], [u, w]]) {
      if (!processedDirEdges.has(dirEdgeKey(p, q))) {
        edgeQueue.push([p, q]);
      }
    }

    steps.push({
      desc: `Ploha (${u}, ${v}, ${w}) dodana u omotac. Nove ivice dodane u red.`,
      faces: faces.map((f) => [...f]),
      visibleFaces: [],
      horizonEdges: [],
      activePoint: w,
      hullVerts: [...hullVerts],
      lastFaces: [[...newFace]],
    });
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
  }

  steps.push({
    desc: "Gift Wrapping zavrsen! Konveksni omotac je kompletan.",
    faces: faces.map((f) => [...f]),
    visibleFaces: [],
    horizonEdges: [],
    activePoint: null,
<<<<<<< HEAD
    hullVerts: hullVertsFromFaces(faces),
=======
    hullVerts: [...hullVerts],
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
    lastFaces: lastAddedFaces.map((f) => [...f]),
    done: true,
  });

  return steps;
}