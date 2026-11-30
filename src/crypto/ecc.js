/**
 * Curva elíptica secp256k1 (y² = x³ + 7 sobre GF(p)) — base de Bitcoin e
 * Ethereum: derivação de chave pública, assinatura ECDSA e geração de
 * endereços (P2PKH Base58Check e EIP-55/Keccak-256).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

import { sha256Bytes, ripemd160Bytes, keccak256Bytes } from './hashes.js'
import {
  base58Encode,
  bigintToBytes,
  bytesToBigint,
  bytesToHex,
} from './encoding.js'
import { modPow, modInv } from './asymmetric.js'

/** Parâmetros públicos da secp256k1 (SEC 2). */
export const SECP256K1 = {
  p: 2n ** 256n - 2n ** 32n - 977n,
  n: 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n,
  gx: 0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n,
  gy: 0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n,
}

const { p: P, n: N } = SECP256K1
const G = { x: SECP256K1.gx, y: SECP256K1.gy }

/**
 * Soma de dois pontos na curva (afim). `a === null` representa o infinito.
 * @param {{x: bigint, y: bigint} | null} a - Primeiro ponto.
 * @param {{x: bigint, y: bigint} | null} b - Segundo ponto.
 * @returns {{x: bigint, y: bigint} | null} Ponto resultante.
 */
export function ecAdd(a, b) {
  if (a === null) return b
  if (b === null) return a
  if (a.x === b.x) {
    if ((a.y + b.y) % P === 0n) return null
    // Duplicação: λ = (3x² + a) / 2y — para secp256k1, a = 0.
    const lam = (3n * a.x * a.x * modInv(2n * a.y, P)) % P
    const x = ((lam * lam - 2n * a.x) % P + P) % P
    const y = ((lam * (a.x - x) - a.y) % P + P) % P
    return { x, y }
  }
  const lam = (((b.y - a.y) * modInv(b.x - a.x, P)) % P + P) % P
  const x = ((lam * lam - a.x - b.x) % P + P) % P
  const y = ((lam * (a.x - x) - a.y) % P + P) % P
  return { x, y }
}

/**
 * Multiplicação escalar k·P por double-and-add.
 * @param {bigint} k - Escalar.
 * @param {{x: bigint, y: bigint}} [point=G] - Ponto base (padrão: gerador G).
 * @returns {{x: bigint, y: bigint} | null} Ponto resultante.
 */
export function ecMul(k, point = G) {
  let result = null
  let addend = point
  k = ((k % N) + N) % N
  while (k > 0n) {
    if (k & 1n) result = ecAdd(result, addend)
    addend = ecAdd(addend, addend)
    k >>= 1n
  }
  return result
}

/**
 * Deriva a chave pública de uma chave privada d: Q = d·G.
 * @param {bigint} d - Chave privada (1 ≤ d < n).
 * @returns {{ x: bigint, y: bigint }} Chave pública (ponto).
 */
export function derivePublicKey(d) {
  return ecMul(d)
}

/**
 * Serializa a chave pública no formato comprimido (33 bytes, prefixo 02/03)
 * ou não-comprimido (65 bytes, prefixo 04).
 * @param {{x: bigint, y: bigint}} pub - Ponto da chave pública.
 * @param {boolean} [compressed=true] - Formato comprimido.
 * @returns {Uint8Array} Bytes serializados.
 */
export function encodePublicKey(pub, compressed = true) {
  const xB = bigintToBytes(pub.x, 32)
  if (compressed) {
    const out = new Uint8Array(33)
    out[0] = pub.y % 2n === 0n ? 0x02 : 0x03
    out.set(xB, 1)
    return out
  }
  const out = new Uint8Array(65)
  out[0] = 0x04
  out.set(xB, 1)
  out.set(bigintToBytes(pub.y, 32), 33)
  return out
}

/**
 * Gera endereço Bitcoin P2PKH: Base58Check(0x00 ‖ RIPEMD160(SHA256(pub))).
 * @param {{x: bigint, y: bigint}} pub - Chave pública.
 * @param {boolean} [compressed=true] - Usa pubkey comprimida.
 * @returns {string} Endereço começando com "1" (mainnet).
 */
export function bitcoinAddress(pub, compressed = true) {
  const pubBytes = encodePublicKey(pub, compressed)
  const hash = ripemd160Bytes(sha256Bytes(pubBytes))
  const payload = new Uint8Array(21)
  payload[0] = 0x00 // mainnet
  payload.set(hash, 1)
  const checksum = sha256Bytes(sha256Bytes(payload)).slice(0, 4)
  const full = new Uint8Array(25)
  full.set(payload)
  full.set(checksum, 21)
  return base58Encode(full)
}

/**
 * Gera endereço Ethereum com checksum EIP-55:
 * últimos 20 bytes do Keccak-256 da pubkey não-comprimida (sem o prefixo 04).
 * @param {{x: bigint, y: bigint}} pub - Chave pública.
 * @returns {string} Endereço 0x com checksum de capitalização.
 */
export function ethereumAddress(pub) {
  const pubBytes = encodePublicKey(pub, false).slice(1) // remove 0x04
  const hash = keccak256Bytes(pubBytes)
  const addr = bytesToHex(hash.slice(12))
  const hashHex = bytesToHex(keccak256Bytes(new TextEncoder().encode(addr)))
  let checksummed = '0x'
  for (let i = 0; i < 40; i++) {
    checksummed += parseInt(hashHex[i], 16) >= 8 ? addr[i].toUpperCase() : addr[i]
  }
  return checksummed
}

/**
 * Assinatura ECDSA: r = (k·G).x mod n; s = k⁻¹(z + r·d) mod n.
 * @param {Uint8Array} messageHash - Hash da mensagem (32 bytes).
 * @param {bigint} d - Chave privada.
 * @param {bigint} [k] - Nonce efêmero (aleatório se omitido; nunca reutilize!).
 * @returns {{ r: bigint, s: bigint, k: bigint }}
 */
export function ecdsaSign(messageHash, d, k) {
  if (k === undefined) {
    const buf = new Uint8Array(32)
    crypto.getRandomValues(buf)
    k = (bytesToBigint(buf) % (N - 1n)) + 1n
  }
  const z = bytesToBigint(messageHash) % N
  const R = ecMul(k)
  const r = R.x % N
  const s = (modInv(k, N) * ((z + r * d) % N)) % N
  return { r, s, k }
}

/**
 * Verificação ECDSA: u1 = z·s⁻¹, u2 = r·s⁻¹; válido se (u1·G + u2·Q).x ≡ r.
 * @param {Uint8Array} messageHash - Hash da mensagem.
 * @param {{r: bigint, s: bigint}} sig - Assinatura.
 * @param {{x: bigint, y: bigint}} pub - Chave pública.
 * @returns {boolean} true se a assinatura é válida.
 */
export function ecdsaVerify(messageHash, sig, pub) {
  const z = bytesToBigint(messageHash) % N
  const w = modInv(sig.s, N)
  const u1 = (z * w) % N
  const u2 = (sig.r * w) % N
  const point = ecAdd(ecMul(u1), ecMul(u2, pub))
  if (point === null) return false
  return point.x % N === sig.r
}

/** modPow re-exportado para demos que precisam de aritmética de campo. */
export { modPow }
