/**
 * Implementação didática do DES (Data Encryption Standard, FIPS 46-3).
 * Estrutura Feistel de 16 rodadas: IP → (L,R) → f(R,K) com expansão E,
 * 8 S-boxes e permutação P → IP⁻¹. Cada rodada é exposta no trace para
 * visualização. Bits são manipulados via BigInt (64 bits por bloco).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

import { bytesToBigint, bigintToBytes } from './encoding.js'

/* Permutação inicial (IP) e final (IP⁻¹), 1-indexadas a partir do MSB. */
const IP = [
  58, 50, 42, 34, 26, 18, 10, 2, 60, 52, 44, 36, 28, 20, 12, 4,
  62, 54, 46, 38, 30, 22, 14, 6, 64, 56, 48, 40, 32, 24, 16, 8,
  57, 49, 41, 33, 25, 17, 9, 1, 59, 51, 43, 35, 27, 19, 11, 3,
  61, 53, 45, 37, 29, 21, 13, 5, 63, 55, 47, 39, 31, 23, 15, 7,
]

const FP = [
  40, 8, 48, 16, 56, 24, 64, 32, 39, 7, 47, 15, 55, 23, 63, 31,
  38, 6, 46, 14, 54, 22, 62, 30, 37, 5, 45, 13, 53, 21, 61, 29,
  36, 4, 44, 12, 52, 20, 60, 28, 35, 3, 43, 11, 51, 19, 59, 27,
  34, 2, 42, 10, 50, 18, 58, 26, 33, 1, 41, 9, 49, 17, 57, 25,
]

/* Expansão E: 32 → 48 bits. */
const E = [
  32, 1, 2, 3, 4, 5, 4, 5, 6, 7, 8, 9,
  8, 9, 10, 11, 12, 13, 12, 13, 14, 15, 16, 17,
  16, 17, 18, 19, 20, 21, 20, 21, 22, 23, 24, 25,
  24, 25, 26, 27, 28, 29, 28, 29, 30, 31, 32, 1,
]

/* Permutação P dentro da função Feistel. */
const P = [
  16, 7, 20, 21, 29, 12, 28, 17, 1, 15, 23, 26, 5, 18, 31, 10,
  2, 8, 24, 14, 32, 27, 3, 9, 19, 13, 30, 6, 22, 11, 4, 25,
]

/* Permuted Choice 1: chave 64 → 56 bits (remove paridade). */
const PC1 = [
  57, 49, 41, 33, 25, 17, 9, 1, 58, 50, 42, 34, 26, 18,
  10, 2, 59, 51, 43, 35, 27, 19, 11, 3, 60, 52, 44, 36,
  63, 55, 47, 39, 31, 23, 15, 7, 62, 54, 46, 38, 30, 22,
  14, 6, 61, 53, 45, 37, 29, 21, 13, 5, 28, 20, 12, 4,
]

/* Permuted Choice 2: 56 → 48 bits por subchave de rodada. */
const PC2 = [
  14, 17, 11, 24, 1, 5, 3, 28, 15, 6, 21, 10,
  23, 19, 12, 4, 26, 8, 16, 7, 27, 20, 13, 2,
  41, 52, 31, 37, 47, 55, 30, 40, 51, 45, 33, 48,
  44, 49, 39, 56, 34, 53, 46, 42, 50, 36, 29, 32,
]

/* Deslocamentos circulares por rodada para C e D (28 bits cada). */
const SHIFTS = [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1]

/* As 8 S-boxes: cada uma mapeia 6 bits → 4 bits (linha = bits extremos, coluna = 4 centrais). */
const SBOX = [
  [
    [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
    [0, 15, 7, 4, 14, 2, 13, 1, 10, 6, 12, 11, 9, 5, 3, 8],
    [4, 1, 14, 8, 13, 6, 2, 11, 15, 12, 9, 7, 3, 10, 5, 0],
    [15, 12, 8, 2, 4, 9, 1, 7, 5, 11, 3, 14, 10, 0, 6, 13],
  ],
  [
    [15, 1, 8, 14, 6, 11, 3, 4, 9, 7, 2, 13, 12, 0, 5, 10],
    [3, 13, 4, 7, 15, 2, 8, 14, 12, 0, 1, 10, 6, 9, 11, 5],
    [0, 14, 7, 11, 10, 4, 13, 1, 5, 8, 12, 6, 9, 3, 2, 15],
    [13, 8, 10, 1, 3, 15, 4, 2, 11, 6, 7, 12, 0, 5, 14, 9],
  ],
  [
    [10, 0, 9, 14, 6, 3, 15, 5, 1, 13, 12, 7, 11, 4, 2, 8],
    [13, 7, 0, 9, 3, 4, 6, 10, 2, 8, 5, 14, 12, 11, 15, 1],
    [13, 6, 4, 9, 8, 15, 3, 0, 11, 1, 2, 12, 5, 10, 14, 7],
    [1, 10, 13, 0, 6, 9, 8, 7, 4, 15, 14, 3, 11, 5, 2, 12],
  ],
  [
    [7, 13, 14, 3, 0, 6, 9, 10, 1, 2, 8, 5, 11, 12, 4, 15],
    [13, 8, 11, 5, 6, 15, 0, 3, 4, 7, 2, 12, 1, 10, 14, 9],
    [10, 6, 9, 0, 12, 11, 7, 13, 15, 1, 3, 14, 5, 2, 8, 4],
    [3, 15, 0, 6, 10, 1, 13, 8, 9, 4, 5, 11, 12, 7, 2, 14],
  ],
  [
    [2, 12, 4, 1, 7, 10, 11, 6, 8, 5, 3, 15, 13, 0, 14, 9],
    [14, 11, 2, 12, 4, 7, 13, 1, 5, 0, 15, 10, 3, 9, 8, 6],
    [4, 2, 1, 11, 10, 13, 7, 8, 15, 9, 12, 5, 6, 3, 0, 14],
    [11, 8, 12, 7, 1, 14, 2, 13, 6, 15, 0, 9, 10, 4, 5, 3],
  ],
  [
    [12, 1, 10, 15, 9, 2, 6, 8, 0, 13, 3, 4, 14, 7, 5, 11],
    [10, 15, 4, 2, 7, 12, 9, 5, 6, 1, 13, 14, 0, 11, 3, 8],
    [9, 14, 15, 5, 2, 8, 12, 3, 7, 0, 4, 10, 1, 13, 11, 6],
    [4, 3, 2, 12, 9, 5, 15, 10, 11, 14, 1, 7, 6, 0, 8, 13],
  ],
  [
    [4, 11, 2, 14, 15, 0, 8, 13, 3, 12, 9, 7, 5, 10, 6, 1],
    [13, 0, 11, 7, 4, 9, 1, 10, 14, 3, 5, 12, 2, 15, 8, 6],
    [1, 4, 11, 13, 12, 3, 7, 14, 10, 15, 6, 8, 0, 5, 9, 2],
    [6, 11, 13, 8, 1, 4, 10, 7, 9, 5, 0, 15, 14, 2, 3, 12],
  ],
  [
    [13, 2, 8, 4, 6, 15, 11, 1, 10, 9, 3, 14, 5, 0, 12, 7],
    [1, 15, 13, 8, 10, 3, 7, 4, 12, 5, 6, 11, 0, 14, 9, 2],
    [7, 11, 4, 1, 9, 12, 14, 2, 0, 6, 10, 13, 15, 3, 5, 8],
    [2, 1, 14, 7, 4, 10, 8, 13, 15, 12, 9, 0, 3, 5, 6, 11],
  ],
]

const MASK28 = (1n << 28n) - 1n
const MASK32 = (1n << 32n) - 1n
const MASK64 = (1n << 64n) - 1n

/**
 * Permuta `input` conforme `table` (posições 1-indexadas a partir do MSB).
 * @param {bigint} input - Valor de entrada.
 * @param {number[]} table - Tabela de permutação.
 * @param {number} inBits - Largura em bits da entrada.
 * @returns {bigint} Valor permutado.
 */
function permute(input, table, inBits) {
  let out = 0n
  for (const pos of table) {
    out = (out << 1n) | ((input >> BigInt(inBits - pos)) & 1n)
  }
  return out
}

/**
 * Rotação circular à esquerda de valor de 28 bits.
 * @param {bigint} v - Valor de 28 bits.
 * @param {number} s - Quantidade de deslocamento.
 * @returns {bigint} Valor rotacionado.
 */
function rotl28(v, s) {
  const b = BigInt(s)
  return ((v << b) | (v >> (28n - b))) & MASK28
}

/**
 * Função Feistel do DES: expansão E, XOR com subchave, S-boxes, permutação P.
 * @param {bigint} r - Metade direita (32 bits).
 * @param {bigint} k - Subchave da rodada (48 bits).
 * @returns {bigint} Saída de 32 bits.
 */
function feistel(r, k) {
  const expanded = permute(r, E, 32) ^ k
  let s = 0n
  for (let i = 0; i < 8; i++) {
    const chunk = Number((expanded >> BigInt((7 - i) * 6)) & 0x3fn)
    const row = ((chunk & 0x20) >> 4) | (chunk & 0x01)
    const col = (chunk >> 1) & 0x0f
    s = (s << 4n) | BigInt(SBOX[i][row][col])
  }
  return permute(s, P, 32)
}

/**
 * Deriva as 16 subchaves de 48 bits a partir da chave de 64 bits.
 * @param {bigint} key - Chave DES (64 bits; bits de paridade ignorados).
 * @returns {bigint[]} Vetor com 16 subchaves.
 */
export function desSubkeys(key) {
  const k56 = permute(key, PC1, 64)
  let c = (k56 >> 28n) & MASK28
  let d = k56 & MASK28
  const keys = []
  for (let i = 0; i < 16; i++) {
    c = rotl28(c, SHIFTS[i])
    d = rotl28(d, SHIFTS[i])
    keys.push(permute((c << 28n) | d, PC2, 56))
  }
  return keys
}

/**
 * Executa o núcleo DES (encriptação ou decriptação) sobre um bloco de 64 bits.
 * @param {bigint} block - Bloco de entrada.
 * @param {bigint[]} keys - Subchaves na ordem desejada (inversa para decifrar).
 * @returns {{ output: bigint, rounds: { i: number, l: string, r: string, k: string }[] }}
 */
function desCore(block, keys) {
  const ip = permute(block, IP, 64)
  let l = (ip >> 32n) & MASK32
  let r = ip & MASK32
  const rounds = []
  for (let i = 0; i < 16; i++) {
    const f = feistel(r, keys[i])
    const nl = r
    const nr = l ^ f
    l = nl
    r = nr
    rounds.push({
      i: i + 1,
      k: keys[i].toString(16).padStart(12, '0'),
      l: l.toString(16).padStart(8, '0'),
      r: r.toString(16).padStart(8, '0'),
    })
  }
  const preoutput = (r << 32n) | l // troca final: R16 || L16
  return { output: permute(preoutput, FP, 64) & MASK64, rounds }
}

/**
 * Encripta um bloco de 64 bits com uma chave de 64 bits.
 * @param {bigint} block - Bloco plaintext.
 * @param {bigint} key - Chave.
 * @returns {{ output: bigint, rounds: object[] }} Ciphertext e trace de rodadas.
 */
export function desEncryptBlock(block, key) {
  return desCore(block, desSubkeys(key))
}

/**
 * Decripta um bloco de 64 bits (subchaves em ordem inversa).
 * @param {bigint} block - Bloco ciphertext.
 * @param {bigint} key - Chave.
 * @returns {{ output: bigint, rounds: object[] }}
 */
export function desDecryptBlock(block, key) {
  return desCore(block, desSubkeys(key).reverse())
}

/**
 * Encripta um buffer em modo ECB com padding PKCS#7 (simplificado, para demo).
 * @param {Uint8Array} data - Dados de entrada.
 * @param {Uint8Array} keyBytes - Chave de 8 bytes.
 * @returns {Uint8Array} Dados cifrados.
 */
export function desEncryptECB(data, keyBytes) {
  const key = bytesToBigint(keyBytes)
  const padLen = data.length % 8 === 0 ? 8 : 8 - (data.length % 8)
  const padded = new Uint8Array(data.length + padLen)
  padded.set(data)
  padded.fill(padLen, data.length)
  const out = new Uint8Array(padded.length)
  for (let i = 0; i < padded.length; i += 8) {
    const block = bytesToBigint(padded.slice(i, i + 8))
    const { output } = desEncryptBlock(block, key)
    out.set(bigintToBytes(output, 8), i)
  }
  return out
}

/**
 * Decripta buffer ECB com padding PKCS#7.
 * @param {Uint8Array} data - Dados cifrados.
 * @param {Uint8Array} keyBytes - Chave de 8 bytes.
 * @returns {Uint8Array} Dados decifrados.
 */
export function desDecryptECB(data, keyBytes) {
  const key = bytesToBigint(keyBytes)
  const out = new Uint8Array(data.length)
  for (let i = 0; i < data.length; i += 8) {
    const block = bytesToBigint(data.slice(i, i + 8))
    const { output } = desDecryptBlock(block, key)
    out.set(bigintToBytes(output, 8), i)
  }
  const padLen = out[out.length - 1]
  return out.slice(0, out.length - padLen)
}
