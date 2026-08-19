export const ALL_CANDIDATES = 0x1ff; // Bits 0..8 (digits 1..9)

export const BIT_COUNT = new Uint8Array(512);
export const LOWEST_BIT_DIGIT = new Uint8Array(512);
export const DIGIT_TO_BIT = new Uint16Array(10);
export const BIT_TO_DIGIT = new Uint8Array(512);

for (let d = 1; d <= 9; d++) {
  DIGIT_TO_BIT[d] = 1 << (d - 1);
}

for (let mask = 0; mask < 512; mask++) {
  let count = 0;
  let firstDigit = 0;
  for (let b = 0; b < 9; b++) {
    if ((mask & (1 << b)) !== 0) {
      count++;
      if (firstDigit === 0) firstDigit = b + 1;
    }
  }
  BIT_COUNT[mask] = count;
  LOWEST_BIT_DIGIT[mask] = firstDigit;
  if (count === 1) {
    BIT_TO_DIGIT[mask] = firstDigit;
  }
}

export const ROW_OF = new Uint8Array(81);
export const COL_OF = new Uint8Array(81);
export const BOX_OF = new Uint8Array(81);
export const PEERS = new Array<Uint8Array>(81);
export const ROW_CELLS = Array.from({ length: 9 }, () => new Uint8Array(9));
export const COL_CELLS = Array.from({ length: 9 }, () => new Uint8Array(9));
export const BOX_CELLS = Array.from({ length: 9 }, () => new Uint8Array(9));

for (let r = 0; r < 9; r++) {
  for (let c = 0; c < 9; c++) {
    const idx = r * 9 + c;
    const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
    ROW_OF[idx] = r;
    COL_OF[idx] = c;
    BOX_OF[idx] = b;
    ROW_CELLS[r][c] = idx;
    COL_CELLS[c][r] = idx;
  }
}

for (let b = 0; b < 9; b++) {
  let count = 0;
  const startR = Math.floor(b / 3) * 3;
  const startC = (b % 3) * 3;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      BOX_CELLS[b][count++] = (startR + r) * 9 + (startC + c);
    }
  }
}

for (let i = 0; i < 81; i++) {
  const r = ROW_OF[i];
  const c = COL_OF[i];
  const b = BOX_OF[i];
  const peerSet = new Set<number>();
  for (let k = 0; k < 9; k++) {
    peerSet.add(ROW_CELLS[r][k]);
    peerSet.add(COL_CELLS[c][k]);
    peerSet.add(BOX_CELLS[b][k]);
  }
  peerSet.delete(i);
  PEERS[i] = Uint8Array.from(Array.from(peerSet));
}

export function getCandidatesList(mask: number): number[] {
  const digits: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if ((mask & (1 << (d - 1))) !== 0) {
      digits.push(d);
    }
  }
  return digits;
}
