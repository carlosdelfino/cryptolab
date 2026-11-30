/**
 * Wehrmacht Enigma I — simulador didático.
 * Rotores I–V, refletores UKW-B/C, plugboard (Steckerbrett), ring settings
 * e stepping com a anomalia do "double-stepping" do rotor do meio.
 * Auto-recíproca: a mesma configuração cifra e decifra.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */

const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

/** Fiações oficiais dos rotores e refletores da Enigma I. */
export const ROTORS = {
  I: { wiring: 'EKMFLGDQVZNTOWYHXUSPAIBRCJ', notch: 'Q' },
  II: { wiring: 'AJDKSIRUXBLHWTMCQGZNPYFVOE', notch: 'E' },
  III: { wiring: 'BDFHJLCPRTXVZNYEIWGAKMUSQO', notch: 'V' },
  IV: { wiring: 'ESOVPZJAYQUIRHXLNFTGKDCMWB', notch: 'J' },
  V: { wiring: 'VZBRGITYUPSDNHLXAWMJQOFECK', notch: 'Z' },
}
export const REFLECTORS = {
  B: 'YRUHQSLDPXNGOKMIEBFZCWVJAT',
  C: 'FVPJIAOYEDRZXWGCTKUQSBNMHL',
}

const idx = (c) => c.charCodeAt(0) - 65
const chr = (i) => A[((i % 26) + 26) % 26]

/**
 * Sinal através de um rotor (posição p, ring r).
 * forward: direita→esquerda; backward: esquerda→direita (inverso).
 */
function rotorPass(rotor, pos, ring, c, forward) {
  const shifted = (idx(c) + pos - ring + 26) % 26
  const out = forward ? idx(rotor.wiring[shifted]) : rotor.wiring.indexOf(chr(shifted))
  return chr(out - pos + ring)
}

/**
 * Avança os rotores antes de cada tecla (double-stepping do rotor do meio).
 * @param {string[]} rotors - [esquerdo, meio, direito]
 * @param {number[]} pos - posições atuais
 */
function step(rotors, pos) {
  const [L, M, R] = rotors
  if (pos[1] === idx(ROTORS[M].notch)) {
    pos[0] = (pos[0] + 1) % 26 // rotor do meio no entalhe → esquerdo avança
    pos[1] = (pos[1] + 1) % 26 // ...e o próprio meio avança (anomalia!)
  }
  if (pos[2] === idx(ROTORS[R].notch)) pos[1] = (pos[1] + 1) % 26
  pos[2] = (pos[2] + 1) % 26 // direito sempre avança
}

/**
 * Cria o estado inicial da máquina.
 * @param {{ rotors?: string[], positions?: number[], rings?: number[], reflector?: string, plugboard?: string }} cfg
 * @returns {{ rotors: string[], pos: number[], rings: number[], reflector: string, plug: Map }}
 */
export function enigmaInit({
  rotors = ['I', 'II', 'III'],
  positions = [0, 0, 0],
  rings = [0, 0, 0],
  reflector = 'B',
  plugboard = '',
} = {}) {
  const plug = new Map()
  for (let i = 0; i < plugboard.length - 1; i += 2) {
    const a = plugboard[i].toUpperCase()
    const b = plugboard[i + 1].toUpperCase()
    if (a >= 'A' && a <= 'Z' && b >= 'A' && b <= 'Z' && a !== b) {
      plug.set(a, b)
      plug.set(b, a)
    }
  }
  return { rotors, pos: [...positions], rings: [...rings], reflector, plug }
}

/**
 * Processa um caractere pela máquina.
 * @param {object} state - Estado retornado por enigmaInit (mutado: posições avançam).
 * @param {string} ch - Letra A-Z.
 * @returns {{ out: string, positions: string }} Letra cifrada e janela de posições após o stepping.
 */
export function enigmaChar(state, ch) {
  const { rotors, pos, rings, reflector, plug } = state
  step(rotors, pos)
  let c = plug.get(ch) || ch
  // direita → esquerda
  for (let i = 2; i >= 0; i--) c = rotorPass(ROTORS[rotors[i]], pos[i], rings[i], c, true)
  c = REFLECTORS[reflector][idx(c)]
  // esquerda → direita (inverso)
  for (let i = 0; i <= 2; i++) c = rotorPass(ROTORS[rotors[i]], pos[i], rings[i], c, false)
  const out = plug.get(c) || c
  return { out, positions: pos.map(chr).join('') }
}

/**
 * Processa um texto inteiro pela Enigma.
 * @param {string} text - Texto (somente letras A-Z são processadas).
 * @param {object} cfg - Mesma config de enigmaInit.
 * @returns {{ output: string, trace: { in: string, out: string, pos: string }[] }}
 */
export function enigma(text, cfg = {}) {
  const state = enigmaInit(cfg)
  const trace = []
  let output = ''
  for (const ch of text.toUpperCase()) {
    if (ch < 'A' || ch > 'Z') {
      trace.push({ in: ch, out: ch, pos: state.pos.map(chr).join('') })
      output += ch
      continue
    }
    const { out, positions } = enigmaChar(state, ch)
    trace.push({ in: ch, out, pos: positions })
    output += out
  }
  return { output, trace }
}
