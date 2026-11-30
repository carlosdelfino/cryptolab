/**
 * Aba "Cifras de Fluxo": RC4 (KSA/PRGA) e ChaCha20 (estado 4×4, quarter-rounds)
 * — geração de keystream e XOR com o texto, com estado visível.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { rc4, rc4DecryptHex, chacha20Text, chacha20DecryptHex, chacha20Block } from '../crypto/stream.js'
import { hexToBytes } from '../crypto/encoding.js'
import { HISTORY } from '../data/history.js'

const SUBS = [
  { id: 'rc4', label: 'RC4' },
  { id: 'chacha20', label: 'ChaCha20' },
]

export default function StreamTab() {
  const [sub, setSub] = useState('chacha20')
  return (
    <Section title="Cifras de Fluxo" subtitle="um bitstream pseudoaleatório XORado ao texto — cifra e decifra são a mesma operação">
      <ul className="subnav">
        {SUBS.map((s) => (
          <li key={s.id}>
            <button className={sub === s.id ? 'tablink active' : 'tablink'} onClick={() => setSub(s.id)}>
              {s.label}
            </button>
          </li>
        ))}
      </ul>
      {sub === 'rc4' && <Rc4Tool />}
      {sub === 'chacha20' && <ChaChaTool />}
    </Section>
  )
}

function Rc4Tool() {
  const [text, setText] = useState('Plaintext')
  const [key, setKey] = useState('Key')
  const [ctHex, setCtHex] = useState('')
  const [decrypting, setDecrypting] = useState(false)

  const r = useMemo(() => {
    try {
      if (decrypting) return { text: rc4DecryptHex(ctHex, key) }
      return rc4(text, key)
    } catch (e) {
      return { error: e.message }
    }
  }, [text, key, ctHex, decrypting])

  return (
    <>
      <FlowDiagram
        stages={[
          { title: 'KSA', desc: 'S-box de 256 bytes embaralhado pela chave (256 trocas).', highlight: true },
          { title: 'PRGA', desc: 'A cada byte: i++, j += S[i], troca S[i]↔S[j], emite S[S[i]+S[j]].' },
          { title: 'XOR', desc: 'Keystream ⊕ texto = ciphertext (simétrico).' },
        ]}
      />
      <ToolPanel title="RC4 — Ferramenta">
        <label className="field">Chave
          <input type="text" value={key} onChange={(e) => setKey(e.target.value)} />
        </label>
        <label className="field-inline">
          <input type="checkbox" checked={decrypting} onChange={(e) => setDecrypting(e.target.checked)} /> Decifrar (hex → texto)
        </label>
        {decrypting ? (
          <label className="field">Ciphertext (hex)
            <input type="text" value={ctHex} onChange={(e) => setCtHex(e.target.value)} placeholder="bbf316e8d9…" />
          </label>
        ) : (
          <label className="field">Texto
            <textarea rows="2" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
        )}
        {r.error ? <p className="error">{r.error}</p> : decrypting ? (
          <ResultBox label="Texto recuperado" value={r.text} />
        ) : (
          <>
            <ResultBox label="Keystream (hex)" value={r.keystream} />
            <ResultBox label="Ciphertext (hex)" value={r.hex} />
          </>
        )}
      </ToolPanel>
      <HistoryCard data={HISTORY.rc4} />
    </>
  )
}

const CHACHA_KEY0 = [...Array(32).keys()].map((i) => i.toString(16).padStart(2, '0')).join('')
const CHACHA_NONCE0 = '000000000000004a00000000'

function ChaChaTool() {
  const [text, setText] = useState("Ladies and Gentlemen of the class of '99")
  const [keyHex, setKeyHex] = useState(CHACHA_KEY0)
  const [nonceHex, setNonceHex] = useState(CHACHA_NONCE0)
  const [ctHex, setCtHex] = useState('')
  const [decrypting, setDecrypting] = useState(false)

  const r = useMemo(() => {
    try {
      if (decrypting) return { text: chacha20DecryptHex(ctHex, keyHex, nonceHex) }
      return chacha20Text(text, keyHex, nonceHex)
    } catch (e) {
      return { error: e.message }
    }
  }, [text, keyHex, nonceHex, ctHex, decrypting])

  const firstState = useMemo(() => {
    try {
      const kw = hexToU32(keyHex)
      const nw = hexToU32(nonceHex)
      return chacha20Block(kw, 1, nw).block
    } catch {
      return null
    }
  }, [keyHex, nonceHex])

  return (
    <>
      <FlowDiagram
        stages={[
          { title: 'Estado 4×4', desc: '"expand 32-byte k" + chave 256 bits + contador + nonce.', detail: '16 palavras u32', highlight: true },
          { title: '20 rodadas', desc: '10 double-rounds: quarter-rounds nas colunas e nas diagonais (add-rotate-xor).' },
          { title: '+ estado inicial', desc: 'Soma o estado trabalhado ao inicial — bloco de 64 bytes.' },
          { title: 'XOR', desc: 'Keystream ⊕ texto; contador++ a cada bloco de 64 bytes.' },
        ]}
      />
      <ToolPanel title="ChaCha20 (IETF) — Ferramenta">
        <label className="field">Chave (hex, 256 bits)
          <input type="text" value={keyHex} onChange={(e) => setKeyHex(e.target.value)} />
        </label>
        <label className="field">Nonce (hex, 96 bits)
          <input type="text" value={nonceHex} onChange={(e) => setNonceHex(e.target.value)} />
        </label>
        <label className="field-inline">
          <input type="checkbox" checked={decrypting} onChange={(e) => setDecrypting(e.target.checked)} /> Decifrar (hex → texto)
        </label>
        {decrypting ? (
          <label className="field">Ciphertext (hex)
            <input type="text" value={ctHex} onChange={(e) => setCtHex(e.target.value)} />
          </label>
        ) : (
          <label className="field">Texto
            <textarea rows="2" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
        )}
        {r.error ? <p className="error">{r.error}</p> : decrypting ? (
          <ResultBox label="Texto recuperado" value={r.text} />
        ) : (
          <>
            <ResultBox label="Keystream (hex)" value={r.keystream} />
            <ResultBox label="Ciphertext (hex)" value={r.hex} />
            {firstState && (
              <>
                <span className="stage-label">1º bloco de keystream — estado final 4×4 (u32, contador 1)</span>
                <div className="state-matrix">
                  {[0, 1, 2, 3].map((row) => (
                    <div key={row} className="state-row">
                      {[0, 1, 2, 3].map((col) => (
                        <span key={col} className="state-cell">
                          {firstState[row * 4 + col].toString(16).padStart(8, '0')}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </ToolPanel>
      <HistoryCard data={HISTORY.chacha20} />
    </>
  )
}

function hexToU32(hex) {
  const by = hexToBytes(hex)
  const w = new Uint32Array(by.length / 4)
  for (let i = 0; i < w.length; i++) {
    w[i] = by[i * 4] | (by[i * 4 + 1] << 8) | (by[i * 4 + 2] << 16) | (by[i * 4 + 3] << 24)
  }
  return w
}
