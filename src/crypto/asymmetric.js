/**
 * Criptografia assimétrica didática: RSA, Diffie–Hellman e ElGamal.
 * Implementa aritmética modular com BigInt e geração de primos via
 * Miller–Rabin — tamanhos pequenos (32–64 bits) propositalmente, para
 * permitir visualizar cada etapa dos cálculos.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

const C = {
  smallPrimes: [3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n],
}

/**
 * Exponenciação modular rápida (quadrados e multiplicações).
 * @param {bigint} base - Base.
 * @param {bigint} exp - Expoente.
 * @param {bigint} mod - Módulo.
 * @returns {bigint} base^exp mod m.
 */
export function modPow(base, exp, mod) {
  base = ((base % mod) + mod) % mod
  let result = 1n
  while (exp > 0n) {
    if (exp & 1n) result = (result * base) % mod
    exp >>= 1n
    base = (base * base) % mod
  }
  return result
}

/**
 * Inverso multiplicativo modular via Euclides estendido.
 * @param {bigint} a - Valor a inverter.
 * @param {bigint} m - Módulo.
 * @returns {bigint} a⁻¹ mod m.
 * @throws {Error} Se não houver inverso (mdc ≠ 1).
 */
export function modInv(a, m) {
  let [t, nt, r, nr] = [0n, 1n, m, ((a % m) + m) % m]
  while (nr !== 0n) {
    const q = r / nr
    ;[t, nt] = [nt, t - q * nt]
    ;[r, nr] = [nr, r - q * nr]
  }
  if (r > 1n) throw new Error('Sem inverso modular (valores não coprimos)')
  return ((t % m) + m) % m
}

/**
 * Teste de primalidade Miller–Rabin determinístico para valores pequenos
 * (bases fixas cobrem n < 3,3·10^24; suficiente para demos de 64 bits).
 * @param {bigint} n - Candidato a primo.
 * @returns {boolean} true se provável primo.
 */
export function isPrime(n) {
  if (n < 2n) return false
  for (const p of C.smallPrimes) {
    if (n === p) return true
    if (n % p === 0n) return false
  }
  let d = n - 1n
  let s = 0n
  while (d % 2n === 0n) {
    d /= 2n
    s++
  }
  const witnesses = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]
  outer: for (const a of witnesses) {
    if (a >= n) continue
    let x = modPow(a, d, n)
    if (x === 1n || x === n - 1n) continue
    for (let i = 0n; i < s - 1n; i++) {
      x = (x * x) % n
      if (x === n - 1n) continue outer
    }
    return false
  }
  return true
}

/**
 * Gera primo aleatório de `bits` bits usando crypto.getRandomValues.
 * @param {number} bits - Tamanho em bits (máx. 64 para as demos).
 * @returns {bigint} Primo provável.
 */
export function randomPrime(bits = 32) {
  const buf = new Uint8Array(Math.ceil(bits / 8))
  for (;;) {
    crypto.getRandomValues(buf)
    let n = 0n
    for (const b of buf) n = (n << 8n) | BigInt(b)
    n &= (1n << BigInt(bits)) - 1n
    n |= 1n << BigInt(bits - 1) // garante o bit mais significativo
    n |= 1n // ímpar
    if (isPrime(n)) return n
    n += 2n
    if (isPrime(n)) return n
  }
}

/* -------------------------------------------------------------------- RSA -- */

/**
 * Gera um par de chaves RSA a partir de dois primos.
 * @param {bigint} p - Primo p.
 * @param {bigint} q - Primo q (≠ p).
 * @param {bigint} [e=65537n] - Expoente público.
 * @returns {{ n: bigint, e: bigint, d: bigint, phi: bigint, p: bigint, q: bigint }}
 */
export function rsaKeyPair(p, q, e = 65537n) {
  const n = p * q
  const phi = (p - 1n) * (q - 1n)
  const d = modInv(e, phi)
  return { n, e, d, phi, p, q }
}

/** Cifra RSA: c = m^e mod n. */
export function rsaEncrypt(m, e, n) {
  if (m >= n) throw new Error('Mensagem maior que n — reduza o texto')
  return modPow(m, e, n)
}

/** Decifra RSA: m = c^d mod n. */
export function rsaDecrypt(c, d, n) {
  return modPow(c, d, n)
}

/* ----------------------------------------------------------- Diffie–Hellman -- */

/**
 * Calcula a chave pública DH: A = g^a mod p.
 * @param {bigint} g - Gerador.
 * @param {bigint} a - Segredo privado.
 * @param {bigint} p - Primo.
 * @returns {bigint} Chave pública.
 */
export function dhPublic(g, a, p) {
  return modPow(g, a, p)
}

/**
 * Segredo compartilhado DH: s = B^a mod p (= A^b mod p).
 * @param {bigint} otherPub - Chave pública do outro lado.
 * @param {bigint} secret - Segredo privado local.
 * @param {bigint} p - Primo.
 * @returns {bigint} Segredo compartilhado.
 */
export function dhShared(otherPub, secret, p) {
  return modPow(otherPub, secret, p)
}

/* ----------------------------------------------------------------- ElGamal -- */

/**
 * Gera chave ElGamal: público (p, g, y) onde y = g^x mod p; privado x.
 * @param {bigint} p - Primo.
 * @param {bigint} g - Gerador.
 * @param {bigint} [x] - Segredo (aleatório se omitido).
 * @returns {{ p: bigint, g: bigint, x: bigint, y: bigint }}
 */
export function elgamalKeyPair(p, g, x) {
  if (x === undefined) {
    const buf = new Uint8Array(8)
    crypto.getRandomValues(buf)
    x = (bytesOf(buf) % (p - 3n)) + 2n
  }
  return { p, g, x, y: modPow(g, x, p) }
}

function bytesOf(buf) {
  let n = 0n
  for (const b of buf) n = (n << 8n) | BigInt(b)
  return n
}

/**
 * Cifra ElGamal: (c1, c2) = (g^k mod p, m·y^k mod p) com k efêmero.
 * @param {bigint} m - Mensagem (0 ≤ m < p).
 * @param {{ p: bigint, g: bigint, y: bigint }} pub - Chave pública.
 * @param {bigint} [k] - Segredo efêmero (aleatório se omitido).
 * @returns {{ c1: bigint, c2: bigint, k: bigint }}
 */
export function elgamalEncrypt(m, pub, k) {
  const { p, g, y } = pub
  if (m >= p) throw new Error('Mensagem ≥ p — reduza o valor')
  if (k === undefined) {
    const buf = new Uint8Array(8)
    crypto.getRandomValues(buf)
    k = (bytesOf(buf) % (p - 3n)) + 2n
  }
  return { c1: modPow(g, k, p), c2: (m * modPow(y, k, p)) % p, k }
}

/**
 * Decifra ElGamal: m = c2 · (c1^x)⁻¹ mod p.
 * @param {bigint} c1 - Primeira parte do ciphertext.
 * @param {bigint} c2 - Segunda parte do ciphertext.
 * @param {bigint} x - Chave privada.
 * @param {bigint} p - Primo.
 * @returns {bigint} Mensagem recuperada.
 */
export function elgamalDecrypt(c1, c2, x, p) {
  const s = modPow(c1, x, p)
  return (c2 * modInv(s, p)) % p
}
