/**
 * Cifras de fluxo: RC4 (KSA + PRGA) e ChaCha20 (IETF, nonce de 96 bits).
 * RC4 gera keystream byte a byte por permutação de um S-box de 256 bytes;
 * ChaCha20 gera blocos de 64 bytes a partir de um estado 4×4 de palavras u32
 * misturado por 20 rodadas (10 "double rounds" coluna + diagonal).
 * Ambas são simétricas e auto-recíprocas: texto ⊕ keystream.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

import { utf8ToBytes, bytesToHex } from './encoding.js'

// ---------- RC4 ----------

/**
 * Key Scheduling Algorithm do RC4.
 * @param {Uint8Array} key - Chave de 1 a 256 bytes.
 * @returns {Uint8Array} S-box inicializado.
 */
function rc4Ksa(key) {
  const S = new Uint8Array(256)
  for (let i = 0; i < 256; i++) S[i] = i
  let j = 0
  for (let i = 0; i < 256; i++) {
    j = (j + S[i] + key[i % key.length]) & 0xff
    ;[S[i], S[j]] = [S[j], S[i]]
  }
  return S
}

/**
 * Gera keystream RC4 (PRGA).
 * @param {Uint8Array} key - Chave ASCII.
 * @param {number} n - Quantidade de bytes de keystream.
 * @returns {Uint8Array} Keystream.
 */
export function rc4Keystream(key, n) {
  const S = rc4Ksa(key)
  const out = new Uint8Array(n)
  let i = 0
  let j = 0
  for (let k = 0; k < n; k++) {
    i = (i + 1) & 0xff
    j = (j + S[i]) & 0xff
    ;[S[i], S[j]] = [S[j], S[i]]
    out[k] = S[(S[i] + S[j]) & 0xff]
  }
  return out
}

/**
 * RC4 completo: texto ASCII ⊕ keystream.
 * @param {string} text - Texto claro (ou bytes latin-1 para decifrar).
 * @param {string} key - Chave ASCII.
 * @returns {{ keystream: string, output: Uint8Array, hex: string }}
 */
export function rc4(text, key) {
  const textBytes = utf8ToBytes(text)
  const ks = rc4Keystream(utf8ToBytes(key), textBytes.length)
  const output = new Uint8Array(textBytes.length)
  for (let i = 0; i < textBytes.length; i++) output[i] = textBytes[i] ^ ks[i]
  return { keystream: bytesToHex(ks), output, hex: bytesToHex(output) }
}

/** Decifra hex com RC4 (mesma operação: XOR com o keystream). */
export function rc4DecryptHex(hexStr, key) {
  const clean = hexStr.replace(/\s+/g, '')
  const ct = new Uint8Array(clean.length / 2)
  for (let i = 0; i < ct.length; i++) ct[i] = parseInt(clean.substr(i * 2, 2), 16)
  const ks = rc4Keystream(utf8ToBytes(key), ct.length)
  const pt = new Uint8Array(ct.length)
  for (let i = 0; i < ct.length; i++) pt[i] = ct[i] ^ ks[i]
  return new TextDecoder().decode(pt)
}

// ---------- ChaCha20 ----------

/** Constantes "expand 32-byte k" — identificam o estado como ChaCha com chave de 256 bits. */
const CHACHA_CONST = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574]

const rotl = (x, n) => ((x << n) | (x >>> (32 - n))) >>> 0

/** Quarter-round do ChaCha sobre o estado (in-place). */
function qr(x, a, b, c, d) {
  x[a] = (x[a] + x[b]) >>> 0; x[d] = rotl(x[d] ^ x[a], 16)
  x[c] = (x[c] + x[d]) >>> 0; x[b] = rotl(x[b] ^ x[c], 12)
  x[a] = (x[a] + x[b]) >>> 0; x[d] = rotl(x[d] ^ x[a], 8)
  x[c] = (x[c] + x[d]) >>> 0; x[b] = rotl(x[b] ^ x[c], 7)
}

function hexToU32le(hexStr) {
  const clean = hexStr.replace(/\s+/g, '')
  const words = []
  for (let i = 0; i < clean.length; i += 8) {
    let w = 0
    const chunk = clean.substr(i, 8)
    for (let b = 0; b < chunk.length; b += 2) {
      const byte = parseInt(chunk.substr(b, 2), 16)
      if (Number.isNaN(byte)) break
      w |= byte << ((b / 2) * 8)
    }
    words.push(w >>> 0)
  }
  return words
}

/**
 * Bloco de keystream ChaCha20 (64 bytes).
 * @param {Uint32Array} keyWords - 8 palavras u32 little-endian (chave de 256 bits).
 * @param {number} counter - Contador de bloco u32.
 * @param {Uint32Array} nonceWords - 3 palavras u32 (nonce IETF de 96 bits).
 * @returns {{ block: Uint32Array, rounds: number[][] }} Bloco final e snapshot a cada double-round.
 */
export function chacha20Block(keyWords, counter, nonceWords) {
  const state = new Uint32Array([...CHACHA_CONST, ...keyWords.slice(0, 8), counter >>> 0, ...nonceWords.slice(0, 3)])
  const working = new Uint32Array(state)
  const rounds = []
  for (let r = 0; r < 10; r++) {
    // colunas
    qr(working, 0, 4, 8, 12); qr(working, 1, 5, 9, 13); qr(working, 2, 6, 10, 14); qr(working, 3, 7, 11, 15)
    // diagonais
    qr(working, 0, 5, 10, 15); qr(working, 1, 6, 11, 12); qr(working, 2, 7, 8, 13); qr(working, 3, 4, 9, 14)
    rounds.push([...working])
  }
  const block = new Uint32Array(16)
  for (let i = 0; i < 16; i++) block[i] = (working[i] + state[i]) >>> 0
  return { block, rounds }
}

function stateToBytes(state) {
  const out = new Uint8Array(64)
  for (let i = 0; i < 16; i++) {
    const w = state[i]
    out[i * 4] = w & 0xff
    out[i * 4 + 1] = (w >>> 8) & 0xff
    out[i * 4 + 2] = (w >>> 16) & 0xff
    out[i * 4 + 3] = (w >>> 24) & 0xff
  }
  return out
}

/**
 * ChaCha20 IETF sobre bytes.
 * @param {Uint8Array} data - Texto claro ou cifrado (a operação é a mesma).
 * @param {string} keyHex - Chave de 256 bits em hex (64 chars).
 * @param {string} nonceHex - Nonce de 96 bits em hex (24 chars).
 * @returns {{ keystream: string, output: Uint8Array, hex: string, blocks: number }}
 */
export function chacha20(data, keyHex, nonceHex, startCounter = 1) {
  const keyWords = hexToU32le(keyHex)
  const nonceWords = hexToU32le(nonceHex)
  if (keyWords.length !== 8) throw new Error('Chave ChaCha20 deve ter 256 bits (64 hex)')
  if (nonceWords.length !== 3) throw new Error('Nonce deve ter 96 bits (24 hex)')
  const out = new Uint8Array(data.length)
  const ks = new Uint8Array(Math.ceil(data.length / 64) * 64)
  for (let i = 0; i * 64 < data.length; i++) {
    const counter = startCounter + i
    const { block } = chacha20Block(new Uint32Array(keyWords), counter, new Uint32Array(nonceWords))
    ks.set(stateToBytes(block), i * 64)
  }
  for (let i = 0; i < data.length; i++) out[i] = data[i] ^ ks[i]
  return {
    keystream: bytesToHex(ks.slice(0, data.length)),
    output: out,
    hex: bytesToHex(out),
    blocks: Math.ceil(data.length / 64),
  }
}

/** Conveniência: ChaCha20 sobre texto ASCII. */
export function chacha20Text(text, keyHex, nonceHex, startCounter = 1) {
  return chacha20(utf8ToBytes(text), keyHex, nonceHex, startCounter)
}

/** Decifra hex com ChaCha20. */
export function chacha20DecryptHex(hexStr, keyHex, nonceHex) {
  const clean = hexStr.replace(/\s+/g, '')
  const ct = new Uint8Array(clean.length / 2)
  for (let i = 0; i < ct.length; i++) ct[i] = parseInt(clean.substr(i * 2, 2), 16)
  const { output } = chacha20(ct, keyHex, nonceHex)
  return new TextDecoder().decode(output)
}
