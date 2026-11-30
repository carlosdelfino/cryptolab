/**
 * Prova de conhecimento zero — protocolo de identificação de Schnorr (1989).
 * Peggy prova a Victor que conhece x tal que y = g^x mod p, sem revelar x.
 * Interativo: compromisso t = g^r → desafio c → resposta s = r + c·x (mod q);
 * Victor verifica g^s = t·y^c. Não-interativo (Fiat–Shamir): c = H(g,y,t,msg).
 * Grupo didático pequeno: p = 23, q = 11, g = 4 (ordem 11).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

import { sha256Bytes } from './hashes.js'
import { utf8ToBytes, bytesToBigint } from './encoding.js'

export const ZKP_P = 23n
export const ZKP_Q = 11n
export const ZKP_G = 4n

const modPow = (b, e, m) => {
  let r = 1n
  let bb = b % m
  while (e > 0n) {
    if (e & 1n) r = (r * bb) % m
    bb = (bb * bb) % m
    e >>= 1n
  }
  return r
}

/** Chave pública y = g^x mod p a partir do segredo x ∈ [1, q−1]. */
export function schnorrPublic(x) {
  return modPow(ZKP_G, BigInt(x), ZKP_P)
}

/** Compromisso: Peggy escolhe r aleatório e envia t = g^r mod p. */
export function schnorrCommit(r) {
  return modPow(ZKP_G, BigInt(r), ZKP_P)
}

/**
 * Desafio Fiat–Shamir: c = SHA-256(g‖y‖t‖contexto) mod q — torna o protocolo
 * não-interativo (a prova vira uma assinatura de conhecimento).
 * @param {bigint} t - Compromisso.
 * @param {bigint} y - Chave pública.
 * @param {string} context - Mensagem/contexto vinculado à prova.
 * @returns {bigint} Desafio em [0, q−1].
 */
export function schnorrChallenge(t, y, context = '') {
  const digest = sha256Bytes(utf8ToBytes(`${ZKP_G}:${y}:${t}:${context}`))
  return bytesToBigint(digest) % ZKP_Q
}

/** Resposta de Peggy: s = r + c·x mod q. */
export function schnorrRespond(r, c, x) {
  return (BigInt(r) + BigInt(c) * BigInt(x)) % ZKP_Q
}

/**
 * Verificação de Victor: g^s ≟ t · y^c (mod p).
 * @returns {{ valid: boolean, lhs: bigint, rhs: bigint }}
 */
export function schnorrVerify(t, c, s, y) {
  const lhs = modPow(ZKP_G, BigInt(s), ZKP_P)
  const rhs = (BigInt(t) * modPow(BigInt(y), BigInt(c), ZKP_P)) % ZKP_P
  return { valid: lhs === rhs, lhs, rhs }
}
