/* Cada tablero toma los colores del uniforme del equipo del pitcher en ese juego.
   campo: fondo · alto: franja superior · cab/cabT: encabezado de cada panel y su letra · ac/acT: acento y su letra · raya: uniforme a rayas */
const EQ = {
  TOR: { id: 141, campo: '#0a2850', alto: '#134a8e', cab: '#134a8e', cabT: '#fff', ac: '#e8291c', acT: '#fff' },
  LAD: { id: 119, campo: '#003a68', alto: '#005a9c', cab: '#005a9c', cabT: '#fff', ac: '#ef3e42', acT: '#fff' },
  PIT: { id: 134, campo: '#14120e', alto: '#27251f', cab: '#fdb827', cabT: '#14120e', ac: '#fdb827', acT: '#14120e' },
  MIL: { id: 158, campo: '#0a1a35', alto: '#12284b', cab: '#ffc52f', cabT: '#12284b', ac: '#ffc52f', acT: '#12284b' },
  NYY: { id: 147, campo: '#0c2340', alto: '#0c2340', cab: '#1c3d66', cabT: '#fff', ac: '#c9d2d8', acT: '#0c2340', raya: 'rgba(255,255,255,.11)' },
  ATL: { id: 144, campo: '#0b1833', alto: '#13274f', cab: '#ce1141', cabT: '#fff', ac: '#ce1141', acT: '#fff' },
  PHI: { id: 143, campo: '#8f0c20', alto: '#c8102e', cab: '#002d72', cabT: '#fff', ac: '#002d72', acT: '#fff', raya: 'rgba(255,255,255,.13)' },
  MIA: { id: 146, campo: '#0c1015', alto: '#151b22', cab: '#00a3e0', cabT: '#081018', ac: '#ef3340', acT: '#fff' },
  DET: { id: 116, campo: '#08182e', alto: '#0c2340', cab: '#fa4616', cabT: '#fff', ac: '#fa4616', acT: '#fff' }
};
/* todos los equipos, para los rivales: número de logo */
const LOGO = { AZ: 109, ATL: 144, BAL: 110, BOS: 111, CHC: 112, CWS: 145, CIN: 113, CLE: 114, COL: 115, DET: 116, HOU: 117, KC: 118, LAA: 108, LAD: 119, MIA: 146, MIL: 158, MIN: 142, NYM: 121, NYY: 147, ATH: 133, PHI: 143, PIT: 134, SD: 135, SF: 137, SEA: 136, STL: 138, TB: 139, TEX: 140, TOR: 141, WSH: 120 };
/* color de cada tipo de pitcheo; sus nombres van en js/textos.js */
const PITCHEO = { FF: '#d22d49', SI: '#e07a00', FC: '#933f2c', SL: '#b89a00', ST: '#c98d2b', CU: '#0092b8', KC: '#6236cd', CH: '#1c9a4a', FS: '#2b8f8f', SV: '#5f7fae' };
/* escala térmica: azul fresco, claro a la mitad, rojo agotado */
const RAMPA = [[0, 22, 82, 200], [25, 88, 150, 232], [50, 226, 228, 232], [72, 246, 148, 104], [90, 222, 52, 38], [100, 168, 14, 22]];
const termo = v => { v = Math.max(0, Math.min(100, v)); let i = 0; while (i < RAMPA.length - 2 && v > RAMPA[i + 1][0]) i++; const a = RAMPA[i], b = RAMPA[i + 1], f = (v - a[0]) / (b[0] - a[0]); return `rgb(${[1, 2, 3].map(k => Math.round(a[k] + (b[k] - a[k]) * f))})` };
const tintaSobre = v => v < 17 || v > 84 ? '#fff' : '#14181d';
