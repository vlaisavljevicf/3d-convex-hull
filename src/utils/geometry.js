// Vektorske operacije
export function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function norm(v) {
  const l = Math.sqrt(dot(v, v));
<<<<<<< HEAD
  // Prag za "nula vektor" namjerno je postavljen ekstremno nisko (blizu
  // najmanje pozitivne vrijednosti koju IEEE754 dvostruka preciznost moze
  // predstaviti bez potkoracenja), a ne na fiksnu vrijednost poput 1e-12.
  // Fiksni prag bi na vrlo maloj skali koordinata (npr. 10^-9 i manje)
  // pogresno tretirao legitimne, ali po apsolutnoj vrijednosti sitne
  // vektore kao da su nula, sprjecavajuci njihovu ispravnu normalizaciju -
  // vidi napomenu o numerickoj robustnosti (skalom zavisna tolerancija).
  return l < 1e-300 ? v : v.map((x) => x / l);
=======
  return l < 1e-12 ? v : v.map((x) => x / l);
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
}

// Orient3D - osnova svih algoritama (Definicija 2.7.1 iz rada)
// Vraca pozitivnu vrijednost ako je D iznad ravni ABC,
// negativnu ako je ispod, 0 ako su koplanarni
export function orient3D(A, B, C, D) {
  const m = [sub(A, D), sub(B, D), sub(C, D)];
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

// Udaljenost tacke od ravni (Definicija 2.6.1 iz rada)
export function distToPlane(faceIndices, pts, p) {
  const [a, b, c] = faceIndices.map((i) => pts[i]);
  const n = cross(sub(b, a), sub(c, a));
  const l = Math.sqrt(dot(n, n));
<<<<<<< HEAD
  if (l < 1e-300) return 0;
=======
  if (l < 1e-12) return 0;
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
  return dot(n, sub(p, a)) / l;
}

// Da li je ploha vidljiva iz tacke (Definicija 2.8.2 iz rada)
<<<<<<< HEAD
export function isFaceVisible(face, pts, pIdx, eps = 0) {
  const [a, b, c] = face;
  return orient3D(pts[a], pts[b], pts[c], pts[pIdx]) > eps;
=======
export function isFaceVisible(face, pts, pIdx) {
  const [a, b, c] = face;
  return orient3D(pts[a], pts[b], pts[c], pts[pIdx]) > 0;
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
}

// Pronalazak horizonta (Definicija 2.8.3 iz rada)
// Vraca ivice koje su granica izmedju vidljivih i nevidljivih ploha
export function findHorizon(visibleFaces) {
  const edgeCount = {};
  visibleFaces.forEach((f) => {
    [
      [f[0], f[1]],
      [f[1], f[2]],
      [f[2], f[0]],
    ].forEach(([u, v]) => {
      const k = u < v ? `${u},${v}` : `${v},${u}`;
      edgeCount[k] = (edgeCount[k] || 0) + 1;
    });
  });
  return Object.entries(edgeCount)
    .filter(([, cnt]) => cnt === 1)
    .map(([k]) => k.split(",").map(Number));
}

<<<<<<< HEAD
function dist2(a, b) {
  const d = sub(a, b);
  return dot(d, d);
}

// Racuna karakteristicnu skalu ulaznog skupa tacaka (dijagonalu bounding-boxa).
// Koristi se za skaliranje tolerancije umjesto fiksnog epsilona, jer isti
// apsolutni epsilon nije podjednako prikladan za koordinate reda 10^-6, 1 i
// 10^6.
export function computeScale(pts) {
  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const [x, y, z] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  const dx = maxX - minX, dy = maxY - minY, dz = maxZ - minZ;
  const diag = Math.sqrt(dx * dx + dy * dy + dz * dz);
  return diag > 0 ? diag : 1;
}

// Vraca toleranciju za orient3D prilagodjenu skali ulaznih tacaka. Bitna
// suptilnost: orient3D racuna determinantu ciji clanovi imaju dimenziju
// zapremine (umnozak tri duzine), pa se sama vrijednost orient3D skalira sa
// L^3 kada se sve koordinate skaliraju faktorom L - NE linearno sa L. Zato
// tolerancija mora biti relFactor * L^3, a ne prosto relFactor * L.
export function adaptiveOrientEps(pts, relFactor = 1e-9) {
  const L = computeScale(pts);
  return relFactor * L * L * L;
}

// Uklanja (skoro) duplirane tacke iz ulaznog skupa, koristeci toleranciju
// zavisnu od skale. Vraca listu jedinstvenih tacaka i mapu koja svaki
// originalni indeks preslikava na indeks u jedinstvenoj listi - potrebno da
// se rezultati algoritma (plohe, hullVerts, itd.) mogu ispravno preslikati
// nazad na indekse originalnog skupa koji vizualizacija koristi.
export function removeDuplicatePoints(pts, epsDist) {
  const kept = [];
  const indexMap = new Array(pts.length);
  const eps2 = epsDist * epsDist;
  for (let i = 0; i < pts.length; i++) {
    let foundIdx = -1;
    for (let j = 0; j < kept.length; j++) {
      if (dist2(pts[i], kept[j]) < eps2) {
        foundIdx = j;
        break;
      }
    }
    if (foundIdx === -1) {
      kept.push(pts[i]);
      indexMap[i] = kept.length - 1;
    } else {
      indexMap[i] = foundIdx;
    }
  }
  return { uniquePts: kept, indexMap };
}

// Pronalazi 4 nekoplanarne tacke za pocetni tetraedar u O(n) vremenu, umjesto
// grubom silom kroz cetiri ugnijezdene petlje (O(n^4) u najgorem slucaju).
// Standardna tehnika sukcesivnog trazenja najudaljenije tacke: tacka -> prava
// -> ravan, koja garantovano pronalazi 4 nekoplanarne tacke ako takve postoje
// (i ispravno detektuje degenerisane slucajeve - identicne, kolinearne ili
// koplanarne tacke - ako ne postoje).
//
// Koraci (svaki O(n)):
//   1) a = ekstremna tacka (najmanja x, pa y, pa z koordinata).
//   2) b = tacka najudaljenija od a (garantovano razlicita od a osim ako su
//      sve tacke medjusobno identicne).
//   3) c = tacka najudaljenija od prave (a,b) (garantovano nekolinearna sa
//      a,b osim ako su sve tacke kolinearne).
//   4) d = tacka najudaljenija od ravni (a,b,c) po apsolutnoj vrijednosti
//      orient3D (garantovano nekoplanarna sa a,b,c osim ako su sve tacke
//      koplanarne).
// Ukupna slozenost: O(n), umjesto O(n^4) grube sile.
export function findInitialTetrahedron(pts, relFactor = 1e-9) {
  const n = pts.length;
  // Karakteristicna skala L ulaznog skupa. Provjere udaljenosti (koraci 2-3)
  // imaju dimenziju duzine, pa im tolerancija skalira sa L; provjera
  // zapremine (korak 4, orient3D) skalira sa L^3. Mijesanje ove dvije
  // tolerancije u istu vrijednost bio bi numericki neispravan pristup.
  const L = computeScale(pts);
  const epsDist = relFactor * L;
  const epsVol = relFactor * L * L * L;

  let a = 0;
  for (let i = 1; i < n; i++) {
    const [x, y, z] = pts[i];
    const [bx, by, bz] = pts[a];
    if (x < bx || (x === bx && y < by) || (x === bx && y === by && z < bz)) {
      a = i;
    }
  }

  let b = -1;
  let bestDist = -1;
  for (let i = 0; i < n; i++) {
    if (i === a) continue;
    const d = dist2(pts[a], pts[i]);
    if (d > bestDist) {
      bestDist = d;
      b = i;
    }
  }
  if (b === -1 || bestDist < epsDist * epsDist) {
    return { degenerate: true, reason: "identical" };
  }

  let c = -1;
  let bestPerp = -1;
  const ab = sub(pts[b], pts[a]);
  const abLen2 = dot(ab, ab);
  for (let i = 0; i < n; i++) {
    if (i === a || i === b) continue;
    const ai = sub(pts[i], pts[a]);
    const t = dot(ai, ab) / abLen2;
    const proj = [
      pts[a][0] + t * ab[0],
      pts[a][1] + t * ab[1],
      pts[a][2] + t * ab[2],
    ];
    const perp2 = dist2(pts[i], proj);
    if (perp2 > bestPerp) {
      bestPerp = perp2;
      c = i;
    }
  }
  if (c === -1 || bestPerp < epsDist * epsDist) {
    return { degenerate: true, reason: "collinear" };
  }

  let d = -1;
  let bestVol = epsVol;
  for (let i = 0; i < n; i++) {
    if (i === a || i === b || i === c) continue;
    const v = Math.abs(orient3D(pts[a], pts[b], pts[c], pts[i]));
    if (v > bestVol) {
      bestVol = v;
      d = i;
    }
  }
  if (d === -1) {
    return { degenerate: true, reason: "coplanar" };
  }

  return { degenerate: false, a, b, c, d };
}

=======
>>>>>>> 0dbeb3eabdf6816296bf9fe401ef8262c37fe23e
// Generisanje random tacaka u [-1, 1]^3
export function generateRandomPoints(n) {
  return Array.from({ length: n }, () => [
    (Math.random() - 0.5) * 2.4,
    (Math.random() - 0.5) * 2.4,
    (Math.random() - 0.5) * 2.4,
  ]);
}