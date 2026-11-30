/**
 * Argon2 (RFC 9106): KDF memory-hard para senhas, vencedor da Password
 * Hashing Competition (2015). Implementação didática das variantes d e id.
 * Internamente usa Blake2b (RFC 7693) para H0, H' e a permutação de blocos.
 * Cada "bloco" tem 1024 bytes = 128 palavras de 64 bits (BigInt).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

const B = BigInt
const MASK64 = (1n << 64n) - 1n

const BLAKE2B_IV = [
  '6a09e667f3bcc908', 'bb67ae8584caa73b', '3c6ef372fe94f82b', 'a54ff53a5f1d36f1',
  '510e527fade682d1', '9b05688c2b3e6c1f', '1f83d9abfb41bd6b', '5be0cd19137e2179',
].map((h) => B(`0x${h}`))

const SIGMA = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  [14, 10, 4, 8, 9, 15, 13, 6, 1, 12, 0, 2, 11, 7, 5, 3],
  [11, 8, 12, 0, 5, 2, 15, 13, 10, 14, 3, 6, 7, 1, 9, 4],
  [7, 9, 3, 1, 13, 12, 11, 14, 2, 6, 5, 10, 4, 0, 15, 8],
  [9, 0, 5, 7, 2, 4, 10, 15, 14, 1, 11, 12, 6, 8, 3, 13],
  [2, 12, 6, 10, 0, 11, 8, 3, 4, 13, 7, 5, 15, 14, 1, 9],
  [12, 5, 1, 15, 14, 13, 4, 10, 0, 7, 6, 3, 9, 2, 8, 11],
  [13, 11, 7, 14, 12, 1, 3, 9, 5, 0, 15, 4, 8, 6, 2, 10],
  [6, 15, 14, 9, 11, 3, 0, 8, 12, 2, 13, 7, 1, 4, 10, 5],
  [10, 2, 8, 4, 7, 6, 1, 5, 15, 11, 9, 14, 3, 12, 13, 0],
]

const rotr64 = (x, n) => ((x >> B(n)) | ((x << B(64 - n)) & MASK64)) & MASK64

/** Função G do Blake2b sobre vetor de 16 palavras (com palavras de mensagem x,y). */
function gb(v, a, b, c, d, x, y) {
  v[a] = (v[a] + v[b] + x) & MASK64
  v[d] = rotr64(v[d] ^ v[a], 32)
  v[c] = (v[c] + v[d]) & MASK64
  v[b] = rotr64(v[b] ^ v[c], 24)
  v[a] = (v[a] + v[b] + y) & MASK64
  v[d] = rotr64(v[d] ^ v[a], 16)
  v[c] = (v[c] + v[d]) & MASK64
  v[b] = rotr64(v[b] ^ v[c], 63)
}

const T32 = 0xffffffffn

/** GB do Argon2 (RFC 9106 §3.6): Blake2b sem mensagem + termo multiplicativo. */
function gp(v, a, b, c, d) {
  const m = (x, y) => 2n * (x & T32) * (y & T32)
  v[a] = (v[a] + v[b] + m(v[a], v[b])) & MASK64
  v[d] = rotr64(v[d] ^ v[a], 32)
  v[c] = (v[c] + v[d] + m(v[c], v[d])) & MASK64
  v[b] = rotr64(v[b] ^ v[c], 24)
  v[a] = (v[a] + v[b] + m(v[a], v[b])) & MASK64
  v[d] = rotr64(v[d] ^ v[a], 16)
  v[c] = (v[c] + v[d] + m(v[c], v[d])) & MASK64
  v[b] = rotr64(v[b] ^ v[c], 63)
}

/** Uma rodada da permutação P (Blake2b sem mensagem) sobre 16 palavras. */
function permRound(v) {
  gp(v, 0, 4, 8, 12); gp(v, 1, 5, 9, 13); gp(v, 2, 6, 10, 14); gp(v, 3, 7, 11, 15)
  gp(v, 0, 5, 10, 15); gp(v, 1, 6, 11, 12); gp(v, 2, 7, 8, 13); gp(v, 3, 4, 9, 14)
}

/**
 * Compressão do Blake2b: h ← h ⊕ f(block), com t (bytes consumidos) e last.
 * @param {bigint[]} h - Estado de 8 palavras.
 * @param {bigint[]} m - Bloco de 16 palavras.
 * @param {bigint} t - Contador de bytes.
 * @param {boolean} last - Flag de último bloco.
 */
function blake2bCompress(h, m, t, last) {
  const v = [...h, ...BLAKE2B_IV]
  v[12] ^= t & MASK64
  v[13] ^= (t >> 64n) & MASK64
  if (last) v[14] ^= MASK64
  for (let r = 0; r < 12; r++) {
    const s = SIGMA[r % 10]
    gb(v, 0, 4, 8, 12, m[s[0]], m[s[1]])
    gb(v, 1, 5, 9, 13, m[s[2]], m[s[3]])
    gb(v, 2, 6, 10, 14, m[s[4]], m[s[5]])
    gb(v, 3, 7, 11, 15, m[s[6]], m[s[7]])
    gb(v, 0, 5, 10, 15, m[s[8]], m[s[9]])
    gb(v, 1, 6, 11, 12, m[s[10]], m[s[11]])
    gb(v, 2, 7, 8, 13, m[s[12]], m[s[13]])
    gb(v, 3, 4, 9, 14, m[s[14]], m[s[15]])
  }
  for (let i = 0; i < 8; i++) h[i] ^= v[i] ^ v[i + 8]
}

function bytesToWords(bytes) {
  const words = []
  for (let i = 0; i < bytes.length; i += 8) {
    let w = 0n
    for (let b = Math.min(8, bytes.length - i) - 1; b >= 0; b--) w = (w << 8n) | B(bytes[i + b])
    words.push(w)
  }
  while (words.length < 16) words.push(0n)
  return words
}

function wordsToBytes(words) {
  const out = new Uint8Array(words.length * 8)
  for (let i = 0; i < words.length; i++) {
    for (let b = 0; b < 8; b++) out[i * 8 + b] = Number((words[i] >> B(8 * b)) & 0xffn)
  }
  return out
}

/**
 * Blake2b sem chave (RFC 7693).
 * @param {Uint8Array} input - Entrada.
 * @param {number} outLen - Tamanho do digest (1–64).
 * @returns {Uint8Array} Digest.
 */
export function blake2b(input, outLen = 64) {
  const h = [...BLAKE2B_IV]
  h[0] ^= B(0x01010000) ^ B(outLen)
  let t = 0
  let off = 0
  while (off < input.length || (input.length === 0 && off === 0)) {
    const chunk = input.slice(off, off + 128)
    const last = off + 128 >= input.length
    t += chunk.length
    const m = bytesToWords(chunk)
    blake2bCompress(h, m, B(t), last)
    off += 128
    if (input.length === 0) break
  }
  return wordsToBytes(h).slice(0, outLen)
}

const le32 = (n) => new Uint8Array([n & 0xff, (n >>> 8) & 0xff, (n >>> 16) & 0xff, (n >>> 24) & 0xff])
const le64big = (n) => {
  const out = new Uint8Array(8)
  for (let i = 0; i < 8; i++) out[i] = Number((n >> B(8 * i)) & 0xffn)
  return out
}
const cat = (...arrs) => {
  const out = new Uint8Array(arrs.reduce((n, a) => n + a.length, 0))
  let o = 0
  for (const a of arrs) {
    out.set(a, o)
    o += a.length
  }
  return out
}

/**
 * H' — hash de tamanho variável do Argon2 (RFC 9106 §3.3).
 * @param {number} outLen - Bytes desejados.
 * @param {Uint8Array} input - Entrada.
 * @returns {Uint8Array}
 */
function hPrime(outLen, input) {
  const prefix = le32(outLen)
  if (outLen <= 64) return blake2b(cat(prefix, input), outLen)
  const out = new Uint8Array(outLen)
  let v = blake2b(cat(prefix, input), 64)
  out.set(v.slice(0, 32), 0)
  let done = 32
  while (outLen - done > 64) {
    v = blake2b(v, 64)
    out.set(v.slice(0, 32), done)
    done += 32
  }
  out.set(blake2b(v, outLen - done), done)
  return out
}

// ---------- núcleo Argon2 ----------

const ZERO_BLOCK = new Array(128).fill(0n)

/** Compressão de dois blocos Argon2: G(X,Y) = R=X⊕Y; Q=P_rows(R); Z=P_cols(Q); out=Z⊕R. */
function argon2Compress(X, Y) {
  const R = X.map((w, i) => w ^ Y[i])
  const Q = [...R]
  for (let row = 0; row < 8; row++) {
    const seg = Q.slice(row * 16, row * 16 + 16)
    permRound(seg)
    for (let j = 0; j < 16; j++) Q[row * 16 + j] = seg[j]
  }
  const Z = [...Q]
  for (let col = 0; col < 8; col++) {
    const seg = []
    for (let row = 0; row < 8; row++) {
      seg.push(Z[row * 16 + col * 2], Z[row * 16 + col * 2 + 1])
    }
    permRound(seg)
    for (let row = 0; row < 8; row++) {
      Z[row * 16 + col * 2] = seg[row * 2]
      Z[row * 16 + col * 2 + 1] = seg[row * 2 + 1]
    }
  }
  return Z.map((w, i) => w ^ R[i])
}

/**
 * Argon2d / Argon2id (versão 0x13, sem secret/ad).
 * @param {object} o
 * @param {string} o.password - Senha (texto).
 * @param {string} o.salt - Salt (texto).
 * @param {number} [o.memory=32] - Memória em KiB (múltiplo de 4·lanes; mín. 8·lanes).
 * @param {number} [o.iterations=3] - Passes sobre a memória.
 * @param {number} [o.lanes=1] - Paralelismo (demo usa 1–4).
 * @param {number} [o.outLen=32] - Tamanho do tag.
 * @param {number} [o.type=2] - 0 = Argon2d, 1 = Argon2i, 2 = Argon2id.
 * @param {string} [o.secretHex=''] - Segredo opcional K (hex) — usado nos vetores do RFC.
 * @param {string} [o.adHex=''] - Dados associados opcionais X (hex).
 * @returns {{ tag: string, params: object, blocks: number }}
 */
export function argon2({ password, salt, memory = 32, iterations = 3, lanes = 1, outLen = 32, type = 2, secretHex = '', adHex = '' }) {
  const pw = typeof password === 'string' ? new TextEncoder().encode(password) : password
  const s = typeof salt === 'string' ? new TextEncoder().encode(salt) : salt
  const kSec = hexToBytesA(secretHex)
  const ad = hexToBytesA(adHex)
  if (lanes < 1 || lanes > 4) throw new Error('lanes deve ser 1–4 nesta demo')
  if (memory < 8 * lanes) throw new Error(`memória mínima é 8·lanes KiB (${8 * lanes})`)
  const mPrime = Math.floor(memory / (4 * lanes)) * (4 * lanes)
  const laneLen = mPrime / lanes
  const segLen = laneLen / 4

  const H0 = blake2b(cat(
    le32(lanes), le32(outLen), le32(mPrime), le32(iterations), le32(0x13), le32(type),
    le32(pw.length), pw, le32(s.length), s, le32(kSec.length), kSec, le32(ad.length), ad,
  ), 64)

  // memória: lanes × laneLen blocos de 128 palavras
  const mem = Array.from({ length: lanes }, () => new Array(laneLen))
  for (let l = 0; l < lanes; l++) {
    mem[l][0] = bytesToBlockWords(hPrime(1024, cat(H0, le32(0), le32(l))))
    mem[l][1] = bytesToBlockWords(hPrime(1024, cat(H0, le32(1), le32(l))))
  }

  // argon2id: primeira metade do passe 0 usa indexação tipo i; o resto, tipo d.
  const useIStyle = (pass, slice) => (type === 2 ? pass === 0 && slice < 2 : type === 1)

  for (let pass = 0; pass < iterations; pass++) {
    for (let slice = 0; slice < 4; slice++) {
      for (let lane = 0; lane < lanes; lane++) {
        const startIdx = pass === 0 && slice === 0 ? 2 : 0
        let addrBlock = null
        let inputBlock = null
        let inputCounter = 0
        for (let i = startIdx; i < segLen; i++) {
          const pos = slice * segLen + i
          const prevPos = pos === 0 ? laneLen - 1 : pos - 1
          const prevBlock = mem[lane][prevPos]

          let J1, J2
          if (useIStyle(pass, slice)) {
            // indexação independente dos dados: bloco de endereços via Blake2b²
            if (i % 128 === 0 || addrBlock === null) {
              inputCounter++
              inputBlock = new Array(128).fill(0n)
              inputBlock[0] = B(pass)
              inputBlock[1] = B(lane)
              inputBlock[2] = B(slice)
              inputBlock[3] = B(mPrime)
              inputBlock[4] = B(iterations)
              inputBlock[5] = B(type)
              inputBlock[6] = B(inputCounter)
              addrBlock = argon2Compress(ZERO_BLOCK, argon2Compress(ZERO_BLOCK, inputBlock))
            }
            const pair = addrBlock[i % 128]
            J1 = Number(pair & 0xffffffffn)
            J2 = Number((pair >> 32n) & 0xffffffffn)
          } else {
            const pair = prevBlock[0]
            J1 = Number(pair & 0xffffffffn)
            J2 = Number((pair >> 32n) & 0xffffffffn)
          }

          const refLane = pass === 0 && slice === 0 ? lane : J2 % lanes
          let refAreaSize
          if (pass === 0) {
            if (slice === 0) refAreaSize = i - 1
            else refAreaSize = slice * segLen + (refLane === lane ? i - 1 : i === 0 ? -1 : 0)
          } else {
            refAreaSize = laneLen - segLen + (refLane === lane ? i - 1 : i === 0 ? -1 : 0)
          }
          if (refAreaSize < 1) refAreaSize = 1
          let rel = B(J1)
          rel = (rel * rel) >> 32n
          rel = B(refAreaSize - 1) - ((B(refAreaSize) * rel) >> 32n)
          const startPos = pass === 0 ? 0 : slice === 3 ? 0 : (slice + 1) * segLen
          const absPos = Number((B(startPos) + rel) % B(laneLen))

          const refBlock = mem[refLane][absPos]
          const compressed = argon2Compress(prevBlock, refBlock)
          mem[lane][pos] = pass === 0
            ? compressed
            : compressed.map((w, k) => w ^ mem[lane][pos][k])
        }
      }
    }
  }

  const finalBlock = mem.map((laneBlocks) => laneBlocks[laneLen - 1])
    .reduce((acc, blk) => acc.map((w, i) => w ^ blk[i]), new Array(128).fill(0n))
  const tag = hPrime(outLen, wordsToBytes(finalBlock))
  return {
    tag: [...tag].map((x) => x.toString(16).padStart(2, '0')).join(''),
    params: { memory: mPrime, iterations, lanes, outLen, type },
    blocks: lanes * laneLen,
  }
}

function hexToBytesA(hex) {
  const clean = (hex || '').replace(/\s+/g, '')
  const out = new Uint8Array(clean.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16)
  return out
}

function bytesToBlockWords(bytes) {
  const words = []
  for (let i = 0; i < 1024; i += 8) {
    let w = 0n
    for (let b = 7; b >= 0; b--) w = (w << 8n) | B(bytes[i + b])
    words.push(w)
  }
  return words
}
