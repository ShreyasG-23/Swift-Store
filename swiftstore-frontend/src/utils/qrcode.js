/**
 * Lightweight, zero-dependency QR Code Generator in pure JavaScript.
 * Generates standard QR Code module matrices (Versions 1-6, Byte mode, ECC M).
 * Perfect for browser/mobile SVG rendering of digital receipts without external network calls.
 */

// Galois Field GF(256) log and exp tables
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(function initGF() {
  let val = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = val;
    EXP[i + 255] = val;
    LOG[val] = i;
    val = (val << 1) ^ (val & 128 ? 0x11d : 0);
  }
})();

function gfMul(x, y) {
  if (x === 0 || y === 0) return 0;
  return EXP[LOG[x] + LOG[y]];
}

// Compute Reed-Solomon error correction generator polynomial
function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= gfMul(poly[j], factor);
      next[j + 1] ^= poly[j];
    }
    poly = next;
  }
  return poly;
}

// Compute error correction codewords
function rsCalculate(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const res = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const coef = data[i] ^ res[0];
    for (let j = 0; j < ecCount - 1; j++) {
      res[j] = res[j + 1] ^ gfMul(gen[j + 1], coef);
    }
    res[ecCount - 1] = gfMul(gen[ecCount], coef);
  }
  return res;
}

// Capacity table for ECC M: [version, totalCodewords, dataCodewords, ecCodewordsPerBlock, numBlocks]
const CAPACITY_M = [
  null,
  { version: 1, size: 21, total: 26, data: 16, ec: 10, align: [] },
  { version: 2, size: 25, total: 44, data: 28, ec: 16, align: [6, 18] },
  { version: 3, size: 29, total: 70, data: 44, ec: 26, align: [6, 22] },
  { version: 4, size: 33, total: 100, data: 64, ec: 18, align: [6, 26], blocks: 2 },
  { version: 5, size: 37, total: 134, data: 86, ec: 24, align: [6, 30], blocks: 2 },
  { version: 6, size: 41, total: 172, data: 108, ec: 16, align: [6, 34], blocks: 4 },
];

export function createQRCodeMatrix(text) {
  const utf8 = new TextEncoder().encode(text);
  let spec = null;
  for (let v = 1; v < CAPACITY_M.length; v++) {
    // 4 bits mode + 8 bits length + data length
    if (utf8.length + 3 <= CAPACITY_M[v].data) {
      spec = CAPACITY_M[v];
      break;
    }
  }
  if (!spec) spec = CAPACITY_M[CAPACITY_M.length - 1];

  // Encode BitStream
  const bits = [];
  function pushBits(val, len) {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1);
    }
  }

  // Byte mode (0100)
  pushBits(0b0100, 4);
  pushBits(Math.min(utf8.length, 255), 8);
  for (let i = 0; i < utf8.length; i++) {
    pushBits(utf8[i], 8);
  }
  // Terminator
  pushBits(0, Math.min(4, spec.data * 8 - bits.length));
  // Byte align
  while (bits.length % 8 !== 0) bits.push(0);

  // Convert bits to bytes
  const dataBytes = new Uint8Array(spec.data);
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j++) {
      b = (b << 1) | bits[i + j];
    }
    dataBytes[i / 8] = b;
  }

  // Padding
  const pad = [0xec, 0x11];
  let pIdx = 0;
  for (let i = bits.length / 8; i < spec.data; i++) {
    dataBytes[i] = pad[pIdx % 2];
    pIdx++;
  }

  // Generate ECC
  const blocks = spec.blocks || 1;
  const dataPerBlock = Math.floor(spec.data / blocks);
  const ecPerBlock = spec.ec;
  const allDataBlocks = [];
  const allEcBlocks = [];

  for (let b = 0; b < blocks; b++) {
    const chunk = dataBytes.slice(b * dataPerBlock, (b + 1) * dataPerBlock);
    allDataBlocks.push(chunk);
    allEcBlocks.push(rsCalculate(chunk, ecPerBlock));
  }

  // Interleave
  const finalCodewords = [];
  for (let i = 0; i < dataPerBlock; i++) {
    for (let b = 0; b < blocks; b++) {
      finalCodewords.push(allDataBlocks[b][i]);
    }
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (let b = 0; b < blocks; b++) {
      finalCodewords.push(allEcBlocks[b][i]);
    }
  }

  // Matrix construction
  const N = spec.size;
  const matrix = Array.from({ length: N }, () => new Array(N).fill(null));
  const isReserved = Array.from({ length: N }, () => new Array(N).fill(false));

  function setModule(r, c, val) {
    matrix[r][c] = val;
    isReserved[r][c] = true;
  }

  // Finder patterns
  function addFinder(top, left) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const nr = top + r;
        const nc = left + c;
        if (nr < 0 || nr >= N || nc < 0 || nc >= N) continue;
        if (r >= 0 && r <= 6 && c >= 0 && c <= 6) {
          const isBlack = r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          setModule(nr, nc, isBlack ? 1 : 0);
        } else {
          setModule(nr, nc, 0); // separator
        }
      }
    }
  }

  addFinder(0, 0);
  addFinder(0, N - 7);
  addFinder(N - 7, 0);

  // Timing patterns
  for (let i = 8; i < N - 8; i++) {
    if (!isReserved[6][i]) setModule(6, i, i % 2 === 0 ? 1 : 0);
    if (!isReserved[i][6]) setModule(i, 6, i % 2 === 0 ? 1 : 0);
  }

  // Dark module
  setModule(4 * spec.version + 9, 8, 1);

  // Alignment patterns
  if (spec.align && spec.align.length > 0) {
    for (const ar of spec.align) {
      for (const ac of spec.align) {
        if (isReserved[ar][ac]) continue;
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            const isBlack = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
            setModule(ar + r, ac + c, isBlack ? 1 : 0);
          }
        }
      }
    }
  }

  // Format info area reservation
  for (let i = 0; i < 9; i++) {
    if (!isReserved[8][i]) isReserved[8][i] = true;
    if (!isReserved[i][8]) isReserved[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    if (!isReserved[8][N - 1 - i]) isReserved[8][N - 1 - i] = true;
    if (!isReserved[N - 1 - i][8]) isReserved[N - 1 - i] = true;
  }

  // Flatten codewords to bitstream
  const dataBits = [];
  for (const byte of finalCodewords) {
    for (let i = 7; i >= 0; i--) {
      dataBits.push((byte >>> i) & 1);
    }
  }

  // Populate data in zig-zag
  let bitIdx = 0;
  let dir = -1; // upwards
  let r = N - 1;
  let c = N - 1;

  while (c > 0) {
    if (c === 6) c--; // Skip vertical timing pattern column
    const colA = c;
    const colB = c - 1;

    while (r >= 0 && r < N) {
      if (!isReserved[r][colA]) {
        const bit = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
        // Apply Mask Pattern 0: (row + col) % 2 === 0
        const mask = (r + colA) % 2 === 0;
        matrix[r][colA] = bit ^ (mask ? 1 : 0);
      }
      if (!isReserved[r][colB]) {
        const bit = bitIdx < dataBits.length ? dataBits[bitIdx++] : 0;
        const mask = (r + colB) % 2 === 0;
        matrix[r][colB] = bit ^ (mask ? 1 : 0);
      }
      r += dir;
    }
    dir = -dir;
    r += dir;
    c -= 2;
  }

  // Write Format Information (ECC M, Mask 0 -> 0x5412 XOR)
  // For Mask 0 and ECC M, standard 15-bit format bits are: 101010000010010
  const formatBits = [1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0];

  // Top-left
  matrix[8][0] = formatBits[0];
  matrix[8][1] = formatBits[1];
  matrix[8][2] = formatBits[2];
  matrix[8][3] = formatBits[3];
  matrix[8][4] = formatBits[4];
  matrix[8][5] = formatBits[5];
  matrix[8][7] = formatBits[6];
  matrix[8][8] = formatBits[7];
  matrix[7][8] = formatBits[8];
  matrix[5][8] = formatBits[9];
  matrix[4][8] = formatBits[10];
  matrix[3][8] = formatBits[11];
  matrix[2][8] = formatBits[12];
  matrix[1][8] = formatBits[13];
  matrix[0][8] = formatBits[14];

  // Second copy (top-right & bottom-left)
  for (let i = 0; i < 7; i++) {
    matrix[N - 1 - i][8] = formatBits[i];
  }
  for (let i = 7; i < 15; i++) {
    matrix[8][N - 15 + i] = formatBits[i];
  }

  return matrix;
}
