/**
 * Utilitários de codificação: bytes ↔ hex, UTF-8 e Base58.
 * Base compartilhada por todos os módulos do laboratório — as demos exibem
 * dados em hexadecimal e endereços blockchain usam Base58Check.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

/**
 * Converte string UTF-8 em array de bytes.
 * @param {string} str - Texto de entrada.
 * @returns {Uint8Array} Bytes codificados em UTF-8.
 */
export function utf8ToBytes(str) {
  return new TextEncoder().encode(str)
}

/**
 * Converte bytes em string hexadecimal minúscula.
 * @param {Uint8Array|number[]} bytes - Bytes de entrada.
 * @param {string} [sep=''] - Separador opcional entre bytes.
 * @returns {string} Representação hexadecimal.
 */
export function bytesToHex(bytes, sep = '') {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join(sep)
}

/**
 * Converte string hexadecimal em bytes. Ignora espaços.
 * @param {string} hex - String hexadecimal.
 * @returns {Uint8Array} Bytes decodificados.
 * @throws {Error} Se a string contiver caracteres não-hex ou comprimento ímpar.
 */
export function hexToBytes(hex) {
  const clean = hex.replace(/\s+/g, '')
  if (clean.length % 2 !== 0 || /[^0-9a-fA-F]/.test(clean)) {
    throw new Error('Hex inválido: use pares de caracteres 0-9 a-f')
  }
  const out = new Uint8Array(clean.length / 2)
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  }
  return out
}

/**
 * Converte BigInt em array de bytes big-endian de comprimento fixo.
 * @param {bigint} n - Número a converter.
 * @param {number} len - Comprimento em bytes do resultado.
 * @returns {Uint8Array} Bytes big-endian.
 */
export function bigintToBytes(n, len) {
  const out = new Uint8Array(len)
  let v = n
  for (let i = len - 1; i >= 0; i--) {
    out[i] = Number(v & 0xffn)
    v >>= 8n
  }
  return out
}

/**
 * Converte bytes em BigInt interpretando-os como big-endian.
 * @param {Uint8Array|number[]} bytes - Bytes de entrada.
 * @returns {bigint} Valor numérico.
 */
export function bytesToBigint(bytes) {
  let n = 0n
  for (const b of bytes) n = (n << 8n) | BigInt(b)
  return n
}

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

/**
 * Codifica bytes em Base58 (alfabeto do Bitcoin).
 * @param {Uint8Array} bytes - Bytes de entrada.
 * @returns {string} String Base58.
 */
export function base58Encode(bytes) {
  let zeros = 0
  while (zeros < bytes.length && bytes[zeros] === 0) zeros++
  let n = bytesToBigint(bytes)
  let out = ''
  while (n > 0n) {
    const rem = Number(n % 58n)
    out = BASE58_ALPHABET[rem] + out
    n /= 58n
  }
  return '1'.repeat(zeros) + out
}
