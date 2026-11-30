/**
 * Funções de hash criptográfico implementadas em JS puro para fins didáticos:
 * MD5, SHA-1, SHA-256, Keccak-256/SHA3-256 e RIPEMD-160.
 * Constantes "nothing-up-my-sleeve" (senos, raízes de primos) são derivadas
 * em tempo de execução quando possível — exatamente como os padrões definem.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

import { bytesToHex } from './encoding.js'

const MASK64 = (1n << 64n) - 1n

/**
 * Padding Merkle–Damgård: byte 0x80, zeros, e comprimento de 64 bits big-endian.
 * @param {Uint8Array} data - Mensagem original.
 * @param {boolean} [littleEndian=false] - Se true, comprimento em little-endian (MD5/RIPEMD).
 * @returns {Uint8Array} Mensagem com padding, múltiplo de 64 bytes.
 */
function mdPad(data, littleEndian = false) {
  const bitLen = data.length * 8
  const withOne = data.length + 1
  const zeros = (56 - (withOne % 64) + 64) % 64
  const out = new Uint8Array(withOne + zeros + 8)
  out.set(data)
  out[data.length] = 0x80
  const view = new DataView(out.buffer)
  if (littleEndian) {
    view.setUint32(out.length - 8, bitLen >>> 0, true)
    view.setUint32(out.length - 4, Math.floor(bitLen / 2 ** 32), true)
  } else {
    view.setUint32(out.length - 8, Math.floor(bitLen / 2 ** 32), false)
    view.setUint32(out.length - 4, bitLen >>> 0, false)
  }
  return out
}

const rotl32 = (x, n) => ((x << n) | (x >>> (32 - n))) >>> 0
const rotr32 = (x, n) => ((x >>> n) | (x << (32 - n))) >>> 0

/* ------------------------------------------------------------------ MD5 -- */

/* K[i] = floor(abs(sin(i+1)) * 2^32) — constantes derivadas de seno (RFC 1321). */
const MD5_K = Array.from({ length: 64 }, (_, i) =>
  Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0,
)
const MD5_S = [
  7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
  5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
  4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
  6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
]

/**
 * MD5 (RFC 1321) — Ron Rivest, 1991.
 * @param {Uint8Array} data - Mensagem.
 * @returns {Uint8Array} Digest de 16 bytes.
 */
export function md5Bytes(data) {
  const msg = mdPad(data, true)
  let [a0, b0, c0, d0] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476]
  const view = new DataView(msg.buffer, msg.byteOffset, msg.byteLength)
  for (let off = 0; off < msg.length; off += 64) {
    const M = Array.from({ length: 16 }, (_, i) => view.getUint32(off + i * 4, true))
    let [a, b, c, d] = [a0, b0, c0, d0]
    for (let i = 0; i < 64; i++) {
      let f
      let g
      if (i < 16) {
        f = (b & c) | (~b & d)
        g = i
      } else if (i < 32) {
        f = (d & b) | (~d & c)
        g = (5 * i + 1) % 16
      } else if (i < 48) {
        f = b ^ c ^ d
        g = (3 * i + 5) % 16
      } else {
        f = c ^ (b | ~d)
        g = (7 * i) % 16
      }
      const tmp = d
      d = c
      c = b
      b = (b + rotl32((a + f + MD5_K[i] + M[g]) >>> 0, MD5_S[i])) >>> 0
      a = tmp
    }
    a0 = (a0 + a) >>> 0
    b0 = (b0 + b) >>> 0
    c0 = (c0 + c) >>> 0
    d0 = (d0 + d) >>> 0
  }
  const out = new Uint8Array(16)
  const dv = new DataView(out.buffer)
  ;[a0, b0, c0, d0].forEach((w, i) => dv.setUint32(i * 4, w, true))
  return out
}

/* ----------------------------------------------------------------- SHA-1 -- */

/**
 * SHA-1 (FIPS 180-1) — NSA, 1995.
 * @param {Uint8Array} data - Mensagem.
 * @returns {Uint8Array} Digest de 20 bytes.
 */
export function sha1Bytes(data) {
  const msg = mdPad(data)
  let [h0, h1, h2, h3, h4] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0]
  const view = new DataView(msg.buffer, msg.byteOffset, msg.byteLength)
  for (let off = 0; off < msg.length; off += 64) {
    const w = new Array(80)
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false)
    for (let i = 16; i < 80; i++) w[i] = rotl32(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1)
    let [a, b, c, d, e] = [h0, h1, h2, h3, h4]
    for (let i = 0; i < 80; i++) {
      let f
      let k
      if (i < 20) {
        f = (b & c) | (~b & d)
        k = 0x5a827999
      } else if (i < 40) {
        f = b ^ c ^ d
        k = 0x6ed9eba1
      } else if (i < 60) {
        f = (b & c) | (b & d) | (c & d)
        k = 0x8f1bbcdc
      } else {
        f = b ^ c ^ d
        k = 0xca62c1d6
      }
      const t = (rotl32(a, 5) + f + e + k + w[i]) >>> 0
      e = d
      d = c
      c = rotl32(b, 30)
      b = a
      a = t
    }
    h0 = (h0 + a) >>> 0
    h1 = (h1 + b) >>> 0
    h2 = (h2 + c) >>> 0
    h3 = (h3 + d) >>> 0
    h4 = (h4 + e) >>> 0
  }
  const out = new Uint8Array(20)
  const dv = new DataView(out.buffer)
  ;[h0, h1, h2, h3, h4].forEach((w, i) => dv.setUint32(i * 4, w, false))
  return out
}

/* --------------------------------------------------------------- SHA-256 -- */

function firstPrimes(n) {
  const primes = []
  for (let c = 2; primes.length < n; c++) {
    if (primes.every((p) => c % p !== 0)) primes.push(c)
  }
  return primes
}

/* H₀ = partes fracionárias das raízes quadradas dos 8 primeiros primos.
   K  = partes fracionárias das raízes cúbicas dos 64 primeiros primos.
   São os "nothing-up-my-sleeve numbers" do FIPS 180-4. */
const SHA256_PRIMES = firstPrimes(64)
const SHA256_H0 = SHA256_PRIMES.slice(0, 8).map(
  (p) => Math.floor((Math.sqrt(p) % 1) * 0x100000000) >>> 0,
)
const SHA256_K = SHA256_PRIMES.map(
  (p) => Math.floor((Math.cbrt(p) % 1) * 0x100000000) >>> 0,
)

/**
 * SHA-256 (FIPS 180-4) — NSA, 2001; base do Bitcoin.
 * @param {Uint8Array} data - Mensagem.
 * @returns {Uint8Array} Digest de 32 bytes.
 */
export function sha256Bytes(data) {
  const msg = mdPad(data)
  const h = [...SHA256_H0]
  const view = new DataView(msg.buffer, msg.byteOffset, msg.byteLength)
  for (let off = 0; off < msg.length; off += 64) {
    const w = new Array(64)
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4, false)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr32(w[i - 15], 7) ^ rotr32(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr32(w[i - 2], 17) ^ rotr32(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, hh] = h
    for (let i = 0; i < 64; i++) {
      const S1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25)
      const ch = (e & f) ^ (~e & g)
      const t1 = (hh + S1 + ch + SHA256_K[i] + w[i]) >>> 0
      const S0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (S0 + maj) >>> 0
      hh = g
      g = f
      f = e
      e = (d + t1) >>> 0
      d = c
      c = b
      b = a
      a = (t1 + t2) >>> 0
    }
    h[0] = (h[0] + a) >>> 0
    h[1] = (h[1] + b) >>> 0
    h[2] = (h[2] + c) >>> 0
    h[3] = (h[3] + d) >>> 0
    h[4] = (h[4] + e) >>> 0
    h[5] = (h[5] + f) >>> 0
    h[6] = (h[6] + g) >>> 0
    h[7] = (h[7] + hh) >>> 0
  }
  const out = new Uint8Array(32)
  const dv = new DataView(out.buffer)
  h.forEach((w, i) => dv.setUint32(i * 4, w, false))
  return out
}

/* ------------------------------------------------------------ RIPEMD-160 -- */

const R1 = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15,
  7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8,
  3, 10, 14, 4, 9, 15, 8, 1, 2, 7, 0, 6, 13, 11, 5, 12,
  1, 9, 11, 10, 0, 8, 12, 4, 13, 3, 7, 15, 14, 5, 6, 2,
  4, 0, 5, 9, 7, 12, 2, 10, 14, 1, 3, 8, 11, 6, 15, 13,
]
const R2 = [
  5, 14, 7, 0, 9, 2, 11, 4, 13, 6, 15, 8, 1, 10, 3, 12,
  6, 11, 3, 7, 0, 13, 5, 10, 14, 15, 8, 12, 4, 9, 1, 2,
  15, 5, 1, 3, 7, 14, 6, 9, 11, 8, 12, 2, 10, 0, 4, 13,
  8, 6, 4, 1, 3, 11, 15, 0, 5, 12, 2, 13, 9, 7, 10, 14,
  12, 15, 10, 4, 1, 5, 8, 7, 6, 2, 13, 14, 0, 3, 9, 11,
]
const S1 = [
  11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8,
  7, 6, 8, 13, 11, 9, 7, 15, 7, 12, 15, 9, 11, 7, 13, 12,
  11, 13, 6, 7, 14, 9, 13, 15, 14, 8, 13, 6, 5, 12, 7, 5,
  11, 12, 14, 15, 14, 15, 9, 8, 9, 14, 5, 6, 8, 6, 5, 12,
  9, 15, 5, 11, 6, 8, 13, 12, 5, 12, 13, 14, 11, 8, 5, 6,
]
const S2 = [
  8, 9, 9, 11, 13, 15, 15, 5, 7, 7, 8, 11, 14, 14, 12, 6,
  9, 13, 15, 7, 12, 8, 9, 11, 7, 7, 12, 7, 6, 15, 13, 11,
  9, 7, 15, 11, 8, 6, 6, 14, 12, 13, 5, 14, 13, 13, 7, 5,
  15, 5, 8, 11, 14, 14, 6, 14, 6, 9, 12, 9, 12, 5, 15, 8,
  8, 5, 12, 9, 12, 5, 14, 6, 8, 13, 6, 5, 15, 13, 11, 11,
]
const K_LEFT = [0x00000000, 0x5a827999, 0x6ed9eba1, 0x8f1bbcdc, 0xa953fd4e]
const K_RIGHT = [0x50a28be6, 0x5c4dd124, 0x6d703ef3, 0x7a6d76e9, 0x00000000]

function ripemdF(j, x, y, z) {
  if (j < 16) return x ^ y ^ z
  if (j < 32) return (x & y) | (~x & z)
  if (j < 48) return (x | ~y) ^ z
  if (j < 64) return (x & z) | (y & ~z)
  return x ^ (y | ~z)
}

/**
 * RIPEMD-160 (1996, projeto europeu RIPE) — usado no endereço Bitcoin.
 * @param {Uint8Array} data - Mensagem.
 * @returns {Uint8Array} Digest de 20 bytes.
 */
export function ripemd160Bytes(data) {
  const msg = mdPad(data, true)
  let [h0, h1, h2, h3, h4] = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0]
  const view = new DataView(msg.buffer, msg.byteOffset, msg.byteLength)
  for (let off = 0; off < msg.length; off += 64) {
    const X = Array.from({ length: 16 }, (_, i) => view.getUint32(off + i * 4, true))
    let [al, bl, cl, dl, el] = [h0, h1, h2, h3, h4]
    let [ar, br, cr, dr, er] = [h0, h1, h2, h3, h4]
    for (let j = 0; j < 80; j++) {
      const jl = Math.floor(j / 16)
      let t = (rotl32((al + ripemdF(j, bl, cl, dl) + X[R1[j]] + K_LEFT[jl]) >>> 0, S1[j]) + el) >>> 0
      al = el
      el = dl
      dl = rotl32(cl, 10)
      cl = bl
      bl = t
      t = (rotl32((ar + ripemdF(79 - j, br, cr, dr) + X[R2[j]] + K_RIGHT[jl]) >>> 0, S2[j]) + er) >>> 0
      ar = er
      er = dr
      dr = rotl32(cr, 10)
      cr = br
      br = t
    }
    const t = (h1 + cl + dr) >>> 0
    h1 = (h2 + dl + er) >>> 0
    h2 = (h3 + el + ar) >>> 0
    h3 = (h4 + al + br) >>> 0
    h4 = (h0 + bl + cr) >>> 0
    h0 = t
  }
  const out = new Uint8Array(20)
  const dv = new DataView(out.buffer)
  ;[h0, h1, h2, h3, h4].forEach((w, i) => dv.setUint32(i * 4, w, true))
  return out
}

/* --------------------------------------------------------- Keccak/SHA-3 -- */

/* Offsets de rotação ρ: indexados por lane [x + 5·y]. */
const RHO = [
  0, 1, 62, 28, 27,
  36, 44, 6, 55, 20,
  3, 10, 43, 25, 39,
  41, 45, 15, 21, 8,
  18, 2, 61, 56, 14,
]

const RC = [
  0x0000000000000001n, 0x0000000000008082n, 0x800000000000808an, 0x8000000080008000n,
  0x000000000000808bn, 0x0000000080000001n, 0x8000000080008081n, 0x8000000000008009n,
  0x000000000000008an, 0x0000000000000088n, 0x0000000080008009n, 0x000000008000000an,
  0x000000008000808bn, 0x800000000000008bn, 0x8000000000008089n, 0x8000000000008003n,
  0x8000000000008002n, 0x8000000000000080n, 0x000000000000800an, 0x800000008000000an,
  0x8000000080008081n, 0x8000000000008080n, 0x0000000080000001n, 0x8000000080008008n,
]

const rotl64 = (x, n) => (n === 0n ? x : ((x << n) | (x >> (64n - n))) & MASK64)

/**
 * Permutação Keccak-f[1600]: 24 rodadas de θ, ρ, π, χ, ι sobre 25 lanes de 64 bits.
 * @param {bigint[]} s - Estado (25 lanes), modificado in-place.
 */
function keccakF(s) {
  const B = new Array(25)
  const C = new Array(5)
  const D = new Array(5)
  for (const rc of RC) {
    // θ — mistura de colunas
    for (let x = 0; x < 5; x++) C[x] = s[x] ^ s[x + 5] ^ s[x + 10] ^ s[x + 15] ^ s[x + 20]
    for (let x = 0; x < 5; x++) D[x] = C[(x + 4) % 5] ^ rotl64(C[(x + 1) % 5], 1n)
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) s[x + 5 * y] ^= D[x]
    // ρ + π — rotações e rearranjo de lanes
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        B[y + 5 * ((2 * x + 3 * y) % 5)] = rotl64(s[x + 5 * y], BigInt(RHO[x + 5 * y]))
      }
    }
    // χ — não-linearidade por linha
    for (let y = 0; y < 5; y++) {
      for (let x = 0; x < 5; x++) {
        s[x + 5 * y] = B[x + 5 * y] ^ (~B[((x + 1) % 5) + 5 * y] & B[((x + 2) % 5) + 5 * y])
      }
    }
    // ι — constante de rodada
    s[0] ^= rc
  }
}

/**
 * Esponja Keccak com parâmetros SHA-3 (rate 136 bytes para saída de 256 bits).
 * @param {Uint8Array} data - Mensagem.
 * @param {number} suffix - Byte de domínio: 0x01 (Keccak legado/Ethereum) ou 0x06 (SHA-3/FIPS 202).
 * @returns {Uint8Array} Digest de 32 bytes.
 */
function keccak256(data, suffix) {
  const rate = 136
  const s = new Array(25).fill(0n)
  const block = new Uint8Array(rate)
  for (let off = 0; off <= data.length; off += rate) {
    const chunk = data.slice(off, off + rate)
    block.fill(0)
    block.set(chunk)
    if (chunk.length < rate) {
      block[chunk.length] |= suffix
      block[rate - 1] |= 0x80
    }
    for (let i = 0; i < rate / 8; i++) {
      let lane = 0n
      for (let j = 7; j >= 0; j--) lane = (lane << 8n) | BigInt(block[i * 8 + j])
      s[i] ^= lane
    }
    keccakF(s)
    if (chunk.length < rate) break
  }
  // Squeeze: 32 bytes dos primeiros 4 lanes little-endian.
  const out = new Uint8Array(32)
  for (let i = 0; i < 4; i++) {
    let lane = s[i]
    for (let j = 0; j < 8; j++) {
      out[i * 8 + j] = Number(lane & 0xffn)
      lane >>= 8n
    }
  }
  return out
}

/**
 * Keccak-256 (versão original da submissão ao NIST — usada pelo Ethereum).
 * @param {Uint8Array} data - Mensagem.
 * @returns {Uint8Array} Digest de 32 bytes.
 */
export function keccak256Bytes(data) {
  return keccak256(data, 0x01)
}

/**
 * SHA3-256 (FIPS 202) — padding de domínio 0x06.
 * @param {Uint8Array} data - Mensagem.
 * @returns {Uint8Array} Digest de 32 bytes.
 */
export function sha3_256Bytes(data) {
  return keccak256(data, 0x06)
}

/* ------------------------------------------------- interface unificada -- */

/** Catálogo dos algoritmos disponíveis no laboratório. */
export const HASH_ALGOS = {
  md5: { name: 'MD5', bits: 128, fn: md5Bytes, status: 'Quebrado (colisões desde 2004)' },
  sha1: { name: 'SHA-1', bits: 160, fn: sha1Bytes, status: 'Quebrado (SHAttered, 2017)' },
  ripemd160: { name: 'RIPEMD-160', bits: 160, fn: ripemd160Bytes, status: 'Legado — usado em endereços Bitcoin' },
  sha256: { name: 'SHA-256', bits: 256, fn: sha256Bytes, status: 'Padrão atual — base do Bitcoin' },
  sha3_256: { name: 'SHA3-256', bits: 256, fn: sha3_256Bytes, status: 'Padrão FIPS 202 (2015)' },
  keccak256: { name: 'Keccak-256', bits: 256, fn: keccak256Bytes, status: 'Usado pelo Ethereum' },
}

/**
 * Gera o digest hexadecimal de uma mensagem pelo algoritmo escolhido.
 * @param {string} algo - Chave em HASH_ALGOS.
 * @param {Uint8Array|string} input - Mensagem (string vira UTF-8).
 * @returns {string} Digest em hexadecimal.
 */
export function hash(algo, input) {
  const data = typeof input === 'string' ? new TextEncoder().encode(input) : input
  return bytesToHex(HASH_ALGOS[algo].fn(data))
}
