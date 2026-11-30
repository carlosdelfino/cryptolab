/**
 * Cifras clássicas de substituição e transposição.
 * Implementações puras e transparentes para fins didáticos: cada função
 * retorna também um "trace" letra a letra para visualização do processo.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

const A_UPPER = 65
const A_LOWER = 97

/**
 * Cifra de César: deslocamento fixo do alfabeto.
 * @param {string} text - Texto de entrada.
 * @param {number} shift - Deslocamento (0-25; negativo decifra).
 * @returns {{ output: string, trace: { in: string, out: string }[] }}
 */
export function caesar(text, shift) {
  const s = ((shift % 26) + 26) % 26
  const trace = []
  let output = ''
  for (const ch of text) {
    const code = ch.charCodeAt(0)
    let out = ch
    if (code >= A_UPPER && code < A_UPPER + 26) {
      out = String.fromCharCode(((code - A_UPPER + s) % 26) + A_UPPER)
    } else if (code >= A_LOWER && code < A_LOWER + 26) {
      out = String.fromCharCode(((code - A_LOWER + s) % 26) + A_LOWER)
    }
    trace.push({ in: ch, out })
    output += out
  }
  return { output, trace }
}

/** ROT13: caso particular da Cifra de César com deslocamento 13. */
export function rot13(text) {
  return caesar(text, 13)
}

/**
 * Atbash: substituição especular (A↔Z, B↔Y, ...), cifra hebraica antiga.
 * @param {string} text - Texto de entrada.
 * @returns {{ output: string, trace: { in: string, out: string }[] }}
 */
export function atbash(text) {
  const trace = []
  let output = ''
  for (const ch of text) {
    const code = ch.charCodeAt(0)
    let out = ch
    if (code >= A_UPPER && code < A_UPPER + 26) {
      out = String.fromCharCode(A_UPPER + 25 - (code - A_UPPER))
    } else if (code >= A_LOWER && code < A_LOWER + 26) {
      out = String.fromCharCode(A_LOWER + 25 - (code - A_LOWER))
    }
    trace.push({ in: ch, out })
    output += out
  }
  return { output, trace }
}

/**
 * Cifra de Vigenère: substituição polialfabética guiada por palavra-chave.
 * @param {string} text - Texto de entrada.
 * @param {string} key - Palavra-chave (somente letras contam).
 * @param {boolean} [decrypt=false] - Se true, reverte o deslocamento.
 * @returns {{ output: string, trace: { in: string, key: string, shift: number, out: string }[] }}
 */
export function vigenere(text, key, decrypt = false) {
  const cleanKey = key.toUpperCase().replace(/[^A-Z]/g, '')
  if (!cleanKey) throw new Error('A palavra-chave precisa ter ao menos uma letra A-Z')
  const trace = []
  let output = ''
  let ki = 0
  for (const ch of text) {
    const code = ch.charCodeAt(0)
    const isUpper = code >= A_UPPER && code < A_UPPER + 26
    const isLower = code >= A_LOWER && code < A_LOWER + 26
    if (!isUpper && !isLower) {
      trace.push({ in: ch, key: '', shift: 0, out: ch })
      output += ch
      continue
    }
    const k = cleanKey.charCodeAt(ki % cleanKey.length) - A_UPPER
    const shift = decrypt ? 26 - k : k
    const base = isUpper ? A_UPPER : A_LOWER
    const out = String.fromCharCode(((code - base + shift) % 26) + base)
    trace.push({ in: ch, key: cleanKey[ki % cleanKey.length], shift: k, out })
    output += out
    ki++
  }
  return { output, trace }
}

/**
 * Cifra de Transposição (Rail Fence / zig-zag).
 * @param {string} text - Texto de entrada.
 * @param {number} rails - Número de trilhos (>= 2).
 * @param {boolean} [decrypt=false] - Se true, decifra.
 * @returns {{ output: string, grid: string[][] }}
 */
export function railFence(text, rails, decrypt = false) {
  if (rails < 2) throw new Error('Use pelo menos 2 trilhos')
  const clean = text.replace(/\n/g, '')
  const grid = Array.from({ length: rails }, () => Array(clean.length).fill(' '))
  let r = 0
  let dir = 1
  const railOf = []
  for (let i = 0; i < clean.length; i++) {
    grid[r][i] = decrypt ? '*' : clean[i]
    railOf.push(r)
    r += dir
    if (r === rails - 1 || r === 0) dir = -dir
  }
  if (!decrypt) return { output: grid.map((row) => row.join('').replace(/ +$/g, '')).join('').replace(/\s+/g, ''), grid }

  // Decifra: conta quantos caracteres vão em cada trilho e repreenche.
  const counts = new Array(rails).fill(0)
  railOf.forEach((rail) => counts[rail]++)
  let idx = 0
  const rows = counts.map((c) => {
    const slice = clean.slice(idx, idx + c).split('')
    idx += c
    return slice
  })
  const pos = new Array(rails).fill(0)
  let output = ''
  for (let i = 0; i < clean.length; i++) {
    output += rows[railOf[i]][pos[railOf[i]]++]
    grid[railOf[i]][i] = rows[railOf[i]][pos[railOf[i]] - 1]
  }
  return { output, grid }
}

/**
 * Cifra Playfair: cifragem por digrafos numa grade 5×5 (I/J fundidos).
 * @param {string} text - Texto de entrada.
 * @param {string} key - Palavra-chave para montar a grade.
 * @param {boolean} [decrypt=false] - Se true, decifra.
 * @returns {{ output: string, square: string[], pairs: { in: string, out: string }[] }}
 */
export function playfair(text, key, decrypt = false) {
  // Monta a grade 5x5: letras da chave primeiro, depois o resto do alfabeto.
  const seen = new Set()
  const square = []
  for (const ch of (key + 'ABCDEFGHIKLMNOPQRSTUVWXYZ').toUpperCase()) {
    const c = ch === 'J' ? 'I' : ch
    if (c >= 'A' && c <= 'Z' && !seen.has(c)) {
      seen.add(c)
      square.push(c)
    }
  }
  const posOf = (c) => {
    const i = square.indexOf(c)
    return [Math.floor(i / 5), i % 5]
  }
  // Prepara digrafos: remove não-letras, funde J→I, separa iguais com X, preenche.
  const letters = text.toUpperCase().replace(/J/g, 'I').replace(/[^A-Z]/g, '')
  const digraphs = []
  for (let i = 0; i < letters.length; ) {
    const a = letters[i]
    let b = letters[i + 1]
    if (b === undefined) b = 'X'
    if (a === b) {
      b = 'X'
      i += 1
    } else {
      i += 2
    }
    digraphs.push(a + b)
  }
  const pairs = []
  let output = ''
  const delta = decrypt ? -1 : 1
  for (const dg of digraphs) {
    const [r1, c1] = posOf(dg[0])
    const [r2, c2] = posOf(dg[1])
    let o1
    let o2
    if (r1 === r2) {
      o1 = square[r1 * 5 + ((c1 + delta + 5) % 5)]
      o2 = square[r2 * 5 + ((c2 + delta + 5) % 5)]
    } else if (c1 === c2) {
      o1 = square[((r1 + delta + 5) % 5) * 5 + c1]
      o2 = square[((r2 + delta + 5) % 5) * 5 + c2]
    } else {
      o1 = square[r1 * 5 + c2]
      o2 = square[r2 * 5 + c1]
    }
    pairs.push({ in: dg, out: o1 + o2 })
    output += o1 + o2 + ' '
  }
  return { output: output.trim(), square, pairs }
}
