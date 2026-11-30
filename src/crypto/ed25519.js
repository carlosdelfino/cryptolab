/**
 * Ed25519 (RFC 8032): EdDSA sobre a curva twisted Edwards -x² + y² = 1 + d·x²y²
 * em F_p, p = 2^255 − 19 (birracionalmente equivalente à Curve25519).
 * Coordenadas estendidas (X:Y:T:Z) evitam inversões por soma — o escalar de 256
 * bits faz ~256 doublings+adds, caro demais em coordenadas afins.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

import { sha512 } from './sha512.js'

const B = BigInt
export const P = (1n << 255n) - 19n
/** Ordem do subgrupo primo gerado por B. */
export const L = (1n << 252n) + 27742317777372353535851937790883648493n

const mod = (x) => ((x % P) + P) % P

function modInv(x) {
  // Euclides estendido: mantém a ≡ x·x0 (mod P); quando a=1, x0 é o inverso.
  let [a, m, x0, inv] = [mod(x), P, 1n, 0n]
  while (a > 1n) {
    const q = a / m
    ;[a, m] = [m, a % m]
    ;[x0, inv] = [inv, x0 - q * inv]
  }
  return mod(x0)
}

const D = mod(-121665n * modInv(121666n))
const SQRT_M1 = 19681161376707505956807079304988542015446066515923890162744021073123829784752n

// Ponto em coordenadas estendidas {X, Y, Z, T}; identidade = (0,1,1,0).
const BASE = {
  X: 15112221349535400772501151409588531511454012693041857206046113283949847762202n,
  Y: 46316835694926478169428394003475163141307993866256225615783033603165251855960n,
  Z: 1n,
  T: 0n,
}
BASE.T = mod(BASE.X * BASE.Y)

const IDENTITY = { X: 0n, Y: 1n, Z: 1n, T: 0n }

/** Soma unificada de pontos da twisted Edwards (a = −1) em coordenadas estendidas. */
function edAdd(P1, P2) {
  const A = mod(P1.X * P2.X)
  const Bv = mod(P1.Y * P2.Y)
  const C = mod(D * P1.T * P2.T)
  const Dv = mod(P1.Z * P2.Z)
  const E = mod((P1.X + P1.Y) * (P2.X + P2.Y) - A - Bv)
  const F = mod(Dv - C)
  const G = mod(Dv + C)
  const H = mod(Bv + A)
  return { X: mod(E * F), Y: mod(G * H), Z: mod(F * G), T: mod(E * H) }
}

/** Multiplicação por escalar: double-and-add sobre os bits (LSB primeiro). */
export function edScalarMult(Pt, s) {
  let result = IDENTITY
  let base = Pt
  while (s > 0n) {
    if (s & 1n) result = edAdd(result, base)
    base = edAdd(base, base)
    s >>= 1n
  }
  return result
}

// ---------- codificação ----------

function intToLe(n, len = 32) {
  const out = new Uint8Array(len)
  for (let i = 0; i < len; i++) out[i] = Number((n >> B(8 * i)) & 0xffn)
  return out
}

function leToInt(bytes) {
  let n = 0n
  for (let i = bytes.length - 1; i >= 0; i--) n = (n << 8n) | B(bytes[i])
  return n
}

/** Codifica ponto: y em little-endian, bit mais alto = paridade de x. */
export function edEncodePoint(Pt) {
  const zInv = modInv(Pt.Z)
  const x = mod(Pt.X * zInv)
  const y = mod(Pt.Y * zInv)
  const out = intToLe(y)
  out[31] |= Number(x & 1n) << 7
  return out
}

/** Decodifica ponto a partir dos 32 bytes (recupera x pela raiz quadrada). */
export function edDecodePoint(bytes) {
  const yBytes = new Uint8Array(bytes)
  const sign = yBytes[31] >> 7
  yBytes[31] &= 0x7f
  const y = leToInt(yBytes)
  const y2 = mod(y * y)
  const u = mod(y2 - 1n)
  const v = mod(D * y2 + 1n)
  const vInv = modInv(v)
  // candidato a raiz quadrada de u/v: x = (u/v)^((p+3)/8), pois p ≡ 5 (mod 8)
  let x = mod(u * vInv)
  const exp = (P + 3n) / 8n
  let root = 1n
  let b2 = x
  let e = exp
  while (e > 0n) {
    if (e & 1n) root = mod(root * b2)
    b2 = mod(b2 * b2)
    e >>= 1n
  }
  x = root
  if (mod(x * x - u * vInv) !== 0n) {
    x = mod(x * SQRT_M1)
    if (mod(x * x - u * vInv) !== 0n) return null
  }
  if (Number(x & 1n) !== sign) x = mod(P - x)
  return { X: x, Y: y, Z: 1n, T: mod(x * y) }
}

// ---------- EdDSA ----------

function hexToBytes(hex) {
  const clean = hex.replace(/\s+/g, '')
  const out = new Uint8Array(clean.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(clean.substr(i * 2, 2), 16)
  return out
}

const concat = (...arrs) => {
  const total = arrs.reduce((n, a) => n + a.length, 0)
  const out = new Uint8Array(total)
  let off = 0
  for (const a of arrs) {
    out.set(a, off)
    off += a.length
  }
  return out
}

/**
 * Deriva o par de chaves a partir de uma seed de 32 bytes.
 * @param {string} seedHex - 64 hex chars (32 bytes).
 * @returns {{ publicKeyHex: string, secretScalar: bigint, prefix: Uint8Array }}
 */
export function ed25519Keygen(seedHex) {
  const seed = hexToBytes(seedHex)
  if (seed.length !== 32) throw new Error('Seed Ed25519 deve ter 32 bytes (64 hex)')
  const h = sha512(seed)
  const aBytes = h.slice(0, 32)
  aBytes[0] &= 248
  aBytes[31] &= 63
  aBytes[31] |= 64
  const secretScalar = leToInt(aBytes)
  const A = edScalarMult(BASE, secretScalar)
  return {
    publicKeyHex: bytesToHexStr(edEncodePoint(A)),
    secretScalar,
    prefix: h.slice(32, 64),
    pubPoint: A,
  }
}

function bytesToHexStr(b) {
  return [...b].map((x) => x.toString(16).padStart(2, '0')).join('')
}

/**
 * Assina uma mensagem (bytes) com a seed.
 * @returns {{ R: string, S: string, signature: string, k: bigint }}
 */
export function ed25519Sign(msgBytes, seedHex) {
  const { secretScalar, prefix, publicKeyHex } = ed25519Keygen(seedHex)
  const r = leToInt(sha512(concat(prefix, msgBytes))) % L
  const R = edScalarMult(BASE, r)
  const Renc = edEncodePoint(R)
  const k = leToInt(sha512(concat(Renc, hexToBytes(publicKeyHex), msgBytes))) % L
  const S = (r + k * secretScalar) % L
  const sig = concat(Renc, intToLe(S))
  return { R: bytesToHexStr(Renc), S: intToLe(S), signature: bytesToHexStr(sig), k, r }
}

/**
 * Verifica assinatura: checa S·B = R + k·A.
 * @returns {{ valid: boolean, details: object }}
 */
export function ed25519Verify(msgBytes, signatureHex, publicKeyHex) {
  const sig = hexToBytes(signatureHex)
  const pub = hexToBytes(publicKeyHex)
  const A = edDecodePoint(pub)
  if (!A || sig.length !== 64) return { valid: false, details: {} }
  const R = edDecodePoint(sig.slice(0, 32))
  if (!R) return { valid: false, details: {} }
  const S = leToInt(sig.slice(32, 64))
  if (S >= L) return { valid: false, details: {} }
  const k = leToInt(sha512(concat(sig.slice(0, 32), pub, msgBytes))) % L
  const left = edScalarMult(BASE, S)
  const right = edAdd(R, edScalarMult(A, k))
  const valid = bytesToHexStr(edEncodePoint(left)) === bytesToHexStr(edEncodePoint(right))
  return { valid, details: { k, left: edEncodePoint(left), right: edEncodePoint(right) } }
}
