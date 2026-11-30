/**
 * Testes de vetores conhecidos para todos os algoritmos do laboratório.
 * Garante que as implementações didáticas produzem saídas corretas.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import assert from 'node:assert/strict'
import { caesar, rot13, atbash, vigenere, railFence, playfair } from '../src/crypto/classical.js'
import { desEncryptBlock, desDecryptBlock } from '../src/crypto/des.js'
import { aesEncryptBlock } from '../src/crypto/aes.js'
import {
  md5Bytes, sha1Bytes, sha256Bytes, ripemd160Bytes,
  keccak256Bytes, sha3_256Bytes,
} from '../src/crypto/hashes.js'
import {
  rsaKeyPair, rsaEncrypt, rsaDecrypt, dhPublic, dhShared,
  elgamalKeyPair, elgamalEncrypt, elgamalDecrypt, isPrime,
} from '../src/crypto/asymmetric.js'
import {
  derivePublicKey, bitcoinAddress, ethereumAddress, ecdsaSign, ecdsaVerify,
} from '../src/crypto/ecc.js'
import { enigma } from '../src/crypto/enigma.js'
import { rc4, chacha20Block, chacha20Text, rc4DecryptHex } from '../src/crypto/stream.js'
import { sha512 } from '../src/crypto/sha512.js'
import { ed25519Keygen, ed25519Sign, ed25519Verify } from '../src/crypto/ed25519.js'
import { blake2b, argon2 } from '../src/crypto/argon2.js'
import { schnorrPublic, schnorrCommit, schnorrRespond, schnorrVerify, schnorrChallenge } from '../src/crypto/zkp.js'
import { bytesToHex, hexToBytes, utf8ToBytes, bytesToBigint, bigintToBytes } from '../src/crypto/encoding.js'
import { createHash } from 'node:crypto'

let passed = 0
function t(name, fn) {
  try {
    fn()
    passed++
    console.log(`  ok  ${name}`)
  } catch (e) {
    console.error(`FAIL  ${name}: ${e.message}`)
    process.exitCode = 1
  }
}
const hex = (b) => bytesToHex(b)
const big = (h) => bytesToBigint(hexToBytes(h))

/* ---------------- cifras clássicas ---------------- */
t('César: VENI→YHQL (shift 3)', () =>
  assert.equal(caesar('VENI', 3).output, 'YHQL'))
t('César decifra volta', () =>
  assert.equal(caesar('YHQL', 23).output, 'VENI'))
t('ROT13 auto-inversa', () =>
  assert.equal(rot13(rot13('hello').output).output, 'hello'))
t('Atbash: ABC→ZYX', () =>
  assert.equal(atbash('ABCxyz').output, 'ZYXcba'))
t('Vigenère ATTACKATDAWN/LEMON', () =>
  assert.equal(vigenere('ATTACKATDAWN', 'LEMON').output, 'LXFOPVEFRNHR'))
t('Vigenère decifra', () =>
  assert.equal(vigenere('LXFOPVEFRNHR', 'LEMON', true).output, 'ATTACKATDAWN'))
t('RailFence ida e volta', () => {
  const enc = railFence('ABCDEFGHIJK', 3)
  assert.equal(railFence(enc.output, 3, true).output, 'ABCDEFGHIJK')
})
t('Playfair HIDETHEGOLD/MONARCHY', () =>
  assert.equal(playfair('HIDETHEGOLD', 'MONARCHY').output.replace(/ /g, ''), 'BFCKPDFIMPBZ'))

/* ---------------- DES ---------------- */
t('DES vetor FIPS: 0123456789ABCDEF → 85E813540F0AB405', () => {
  const { output } = desEncryptBlock(big('0123456789ABCDEF'), big('133457799BBCDFF1'))
  assert.equal(hex(bigintToBytes(output, 8)).toUpperCase(), '85E813540F0AB405')
})
t('DES decifra volta', () => {
  const { output } = desDecryptBlock(big('85E813540F0AB405'), big('133457799BBCDFF1'))
  assert.equal(hex(bigintToBytes(output, 8)).toUpperCase(), '0123456789ABCDEF')
})

/* ---------------- AES ---------------- */
t('AES-128 vetor FIPS-197', () => {
  const { output } = aesEncryptBlock(
    hexToBytes('00112233445566778899aabbccddeeff'),
    hexToBytes('000102030405060708090a0b0c0d0e0f'),
  )
  assert.equal(hex(output), '69c4e0d86a7b0430d8cdb78070b4c55a')
})

/* ---------------- hashes ---------------- */
t('MD5("") = d41d8cd9…', () =>
  assert.equal(hex(md5Bytes(utf8ToBytes(''))), 'd41d8cd98f00b204e9800998ecf8427e'))
t('MD5("abc") = 90015098…', () =>
  assert.equal(hex(md5Bytes(utf8ToBytes('abc'))), '900150983cd24fb0d6963f7d28e17f72'))
t('MD5 mensagem longa', () =>
  assert.equal(
    hex(md5Bytes(utf8ToBytes('The quick brown fox jumps over the lazy dog'))),
    '9e107d9d372bb6826bd81d3542a419d6',
  ))
t('SHA-1("abc") = a9993e36…', () =>
  assert.equal(hex(sha1Bytes(utf8ToBytes('abc'))), 'a9993e364706816aba3e25717850c26c9cd0d89d'))
t('SHA-256("abc") = ba7816bf…', () =>
  assert.equal(
    hex(sha256Bytes(utf8ToBytes('abc'))),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  ))
t('SHA-256("") = e3b0c442…', () =>
  assert.equal(
    hex(sha256Bytes(utf8ToBytes(''))),
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  ))
t('RIPEMD-160("") = 9c1185a5…', () =>
  assert.equal(hex(ripemd160Bytes(utf8ToBytes(''))), '9c1185a5c5e9fc54612808977ee8f548b2258d31'))
t('RIPEMD-160("abc") = 8eb208f7…', () =>
  assert.equal(hex(ripemd160Bytes(utf8ToBytes('abc'))), '8eb208f7e05d987a9b044a8e98c6b087f15a0bfc'))
t('Keccak-256("") = c5d24601…', () =>
  assert.equal(hex(keccak256Bytes(utf8ToBytes(''))), 'c5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470'))
t('Keccak-256("abc") = 4e03657a…', () =>
  assert.equal(hex(keccak256Bytes(utf8ToBytes('abc'))), '4e03657aea45a94fc7d47ba826c8d667c0d1e6e33a64a036ec44f58fa12d6c45'))
t('SHA3-256("abc") = 3a985da7…', () =>
  assert.equal(hex(sha3_256Bytes(utf8ToBytes('abc'))), '3a985da74fe225b2045c172d6bd390bd855f086e3e9d525b46bfe24511431532'))

/* ---------------- assimétricas ---------------- */
t('isPrime básico', () => {
  assert.equal(isPrime(97n), true)
  assert.equal(isPrime(91n), false)
})
t('RSA 61/53/e=17 → m=65 cifra/decifra', () => {
  const k = rsaKeyPair(61n, 53n, 17n)
  const c = rsaEncrypt(65n, k.e, k.n)
  assert.equal(c, 2790n)
  assert.equal(rsaDecrypt(c, k.d, k.n), 65n)
})
t('DH exemplo clássico p=23 g=5 a=6 b=15', () => {
  const A = dhPublic(5n, 6n, 23n)   // 8
  const B = dhPublic(5n, 15n, 23n)  // 19
  assert.equal(A, 8n)
  assert.equal(B, 19n)
  assert.equal(dhShared(B, 6n, 23n), dhShared(A, 15n, 23n))
  assert.equal(dhShared(B, 6n, 23n), 2n)
})
t('ElGamal p=23 g=5 x=6 k=11 m=9', () => {
  const keys = elgamalKeyPair(23n, 5n, 6n)   // y = 8
  const enc = elgamalEncrypt(9n, keys, 11n)
  assert.equal(elgamalDecrypt(enc.c1, enc.c2, 6n, 23n), 9n)
})

/* ---------------- secp256k1 / endereços ---------------- */
t('secp256k1: d=1 → G', () => {
  const pub = derivePublicKey(1n)
  assert.equal(pub.x.toString(16), '79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798')
})
t('Bitcoin d=1 → 1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH', () =>
  assert.equal(bitcoinAddress(derivePublicKey(1n)), '1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH'))
t('Ethereum d=1 → 0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf', () =>
  assert.equal(ethereumAddress(derivePublicKey(1n)), '0x7E5F4552091A69125d5DfCb7b8C2659029395Bdf'))
t('ECDSA assina e verifica', () => {
  const mh = sha256Bytes(utf8ToBytes('msg'))
  const sig = ecdsaSign(mh, 7n, 11n)
  assert.equal(ecdsaVerify(mh, sig, derivePublicKey(7n)), true)
  assert.equal(ecdsaVerify(sha256Bytes(utf8ToBytes('outra')), sig, derivePublicKey(7n)), false)
})

/* ---------------- Enigma ---------------- */
t('Enigma I II III AAA UKW-B: AAAAA → BDZGO', () => {
  const { output } = enigma('AAAAA', { rotors: ['I', 'II', 'III'], positions: [0, 0, 0], reflector: 'B' })
  assert.equal(output, 'BDZGO')
})
t('Enigma auto-recíproca', () => {
  const cfg = { rotors: ['I', 'II', 'III'], positions: [5, 10, 20], reflector: 'B', plugboard: 'AZBYCX' }
  const enc = enigma('HELLOWORLD', cfg).output
  assert.equal(enigma(enc, cfg).output, 'HELLOWORLD')
})
t('Enigma: refletor nunca mapeia letra nela mesma', () => {
  const { trace } = enigma('THEQUICKBROWNFOX', { rotors: ['III', 'II', 'I'], positions: [0, 0, 0], reflector: 'C' })
  for (const step of trace) assert.notEqual(step.in, step.out)
})

/* ---------------- RC4 / ChaCha20 ---------------- */
t('RC4 vetor Wikipédia: Key/Plaintext → BBF316E8D940AF0AD3', () => {
  const { hex: h } = rc4('Plaintext', 'Key')
  assert.equal(h.toUpperCase(), 'BBF316E8D940AF0AD3')
})
t('RC4 decifra volta', () => {
  const { hex: h } = rc4('segredo qualquer', 'chave123')
  assert.equal(rc4DecryptHex(h, 'chave123'), 'segredo qualquer')
})
t('ChaCha20 bloco RFC 8439 §2.3.2', () => {
  const key = [...Array(32).keys()].map((i) => i.toString(16).padStart(2, '0')).join('')
  const nonce = '000000090000004a00000000'
  const toWords = (hx) => {
    const by = hexToBytes(hx)
    const w = new Uint32Array(by.length / 4)
    for (let i = 0; i < w.length; i++) w[i] = by[i * 4] | (by[i * 4 + 1] << 8) | (by[i * 4 + 2] << 16) | (by[i * 4 + 3] << 24)
    return w
  }
  const { block } = chacha20Block(toWords(key), 1, toWords(nonce))
  // RFC lista o bloco serializado (little-endian por palavra)
  const ser = []
  for (let i = 0; i < 4; i++) for (let b = 0; b < 4; b++) ser.push((block[i] >>> (8 * b)) & 0xff)
  assert.equal(bytesToHex(ser), '10f1e7e4d13b5915500fdd1fa32071c4')
})
t('ChaCha20 cifra RFC 8439 §2.4.2', () => {
  const key = [...Array(32).keys()].map((i) => i.toString(16).padStart(2, '0')).join('')
  const nonce = '000000000000004a00000000'
  const pt = "Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it."
  const { hex: h } = chacha20Text(pt, key, nonce)
  assert.equal(h.slice(0, 64), '6e2e359a2568f98041ba0728dd0d6981e97e7aec1d4360c20a27afccfd9fae0b')
})

/* ---------------- SHA-512 / Ed25519 ---------------- */
t('SHA-512("abc") confere com Node crypto', () =>
  assert.equal(
    bytesToHex(sha512(utf8ToBytes('abc'))),
    createHash('sha512').update('abc').digest('hex'),
  ))
const ED25519_SEED1 = '9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60'
t('Ed25519 RFC 8032 vetor 1: pubkey', () => {
  const { publicKeyHex } = ed25519Keygen(ED25519_SEED1)
  assert.equal(publicKeyHex, 'd75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a')
})
t('Ed25519 RFC 8032 vetor 1: assinatura msg vazia', () => {
  const { signature } = ed25519Sign(new Uint8Array(0), ED25519_SEED1)
  assert.equal(
    signature,
    'e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e06522490155' +
    '5fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b',
  )
})
t('Ed25519 verifica assinatura própria', () => {
  const seed = '11'.repeat(32)
  const { publicKeyHex } = ed25519Keygen(seed)
  const { signature } = ed25519Sign(utf8ToBytes('mensagem'), seed)
  assert.equal(ed25519Verify(utf8ToBytes('mensagem'), signature, publicKeyHex).valid, true)
  assert.equal(ed25519Verify(utf8ToBytes('adulterada'), signature, publicKeyHex).valid, false)
})

/* ---------------- Blake2b / Argon2 ---------------- */
t('Blake2b-512("abc") confere com Node crypto', () =>
  assert.equal(
    bytesToHex(blake2b(utf8ToBytes('abc'), 64)),
    createHash('blake2b512').update('abc').digest('hex'),
  ))
t('Argon2id m=32 t=3 p=1 confere com referência', () => {
  const { tag } = argon2({ password: 'password', salt: 'somesalt', memory: 32, iterations: 3, lanes: 1 })
  assert.equal(tag, '6d4c5fa26a057c23e3a4f72ae34c64e71398c851f2c79464e3e670ed41b543f9')
})
t('Argon2d m=32 t=3 p=1 confere com referência', () => {
  const { tag } = argon2({ password: 'password', salt: 'somesalt', memory: 32, iterations: 3, lanes: 1, type: 0 })
  assert.equal(tag, 'fc0b95f9d43b4bcf179e2e3a256ace5dbb2040434fa38f1ea5676a747b34a1d1')
})
t('Argon2id m=64 t=2 p=2 confere com referência', () => {
  const { tag } = argon2({ password: 'password', salt: 'somesalt', memory: 64, iterations: 2, lanes: 2 })
  assert.equal(tag, '94387415dfb84ed1977465a1e8626073adf42bd4eeae1faa1dd4e23a1ff6859f')
})

/* ---------------- ZK: Schnorr ---------------- */
t('Schnorr: x=3 r=7 c=2 → s=2 e verifica', () => {
  const y = schnorrPublic(3n)     // 4^3 mod 23 = 18
  assert.equal(y, 18n)
  const t = schnorrCommit(7n)     // 4^7 mod 23 = 8
  assert.equal(t, 8n)
  const s = schnorrRespond(7n, 2n, 3n) // (7 + 6) mod 11 = 2
  assert.equal(s, 2n)
  assert.equal(schnorrVerify(t, 2n, s, y).valid, true)
})
t('Schnorr Fiat–Shamir não-interativo', () => {
  const x = 5n
  const y = schnorrPublic(x)
  const r = 9n
  const t = schnorrCommit(r)
  const c = schnorrChallenge(t, y, 'contexto')
  const s = schnorrRespond(r, c, x)
  assert.equal(schnorrVerify(t, c, s, y).valid, true)
  // desafio diferente → prova inválida
  assert.equal(schnorrVerify(t, (c + 1n) % 11n, s, y).valid, false)
})

console.log(`\n${passed} testes passaram`)
if (process.exitCode) process.exit(process.exitCode)
