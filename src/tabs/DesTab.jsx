/**
 * Aba do DES: ferramenta por bloco (hex) com trace das 16 rodadas Feistel,
 * ferramenta de texto (ECB), diagrama de estágios e história.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { desEncryptBlock, desDecryptBlock, desEncryptECB, desDecryptECB } from '../crypto/des.js'
import { hexToBytes, bytesToHex, utf8ToBytes, bytesToBigint, bigintToBytes } from '../crypto/encoding.js'
import { HISTORY } from '../data/history.js'

export default function DesTab() {
  const [blockHex, setBlockHex] = useState('0123456789ABCDEF')
  const [keyHex, setKeyHex] = useState('133457799BBCDFF1')
  const [mode, setMode] = useState('enc')
  const [text, setText] = useState('DES demo!')

  const block = useMemo(() => {
    try {
      const b = hexToBytes(blockHex)
      const k = hexToBytes(keyHex)
      if (b.length !== 8 || k.length !== 8) return { error: 'Bloco e chave precisam ter exatos 8 bytes (16 hex)' }
      const fn = mode === 'enc' ? desEncryptBlock : desDecryptBlock
      const r = fn(bytesToBigint(b), bytesToBigint(k))
      return { hex: bytesToHex(bigintToBytes(r.output, 8)), rounds: r.rounds }
    } catch (e) {
      return { error: e.message }
    }
  }, [blockHex, keyHex, mode])

  const ecb = useMemo(() => {
    try {
      const k = hexToBytes(keyHex)
      if (k.length !== 8) return null
      const enc = desEncryptECB(utf8ToBytes(text), k)
      const dec = desDecryptECB(enc, k)
      return { hex: bytesToHex(enc, ' '), text: new TextDecoder().decode(dec) }
    } catch {
      return null
    }
  }, [text, keyHex])

  return (
    <Section
      title="DES — Data Encryption Standard"
      subtitle="a rede de Feistel da IBM/NSA que reinou de 1977 a 1998"
    >
      <FlowDiagram
        stages={[
          { title: 'Bloco 64 bits', desc: 'Plaintext dividido em blocos de 8 bytes.', detail: blockHex.toUpperCase() || '—' },
          { title: 'Permutação Inicial (IP)', desc: 'Embaralha os 64 bits antes das rodadas.' },
          { title: '16 rodadas de Feistel', desc: 'Lᵢ₊₁=Rᵢ, Rᵢ₊₁=Lᵢ⊕f(Rᵢ,Kᵢ). f = Expansão E (32→48) ⊕ subchave → 8 S-boxes (6→4 bits) → permutação P.', detail: 'chave efetiva: 56 bits', highlight: true },
          { title: 'Troca final + IP⁻¹', desc: 'R₁₆‖L₁₆ passa pela permutação inversa.', },
          { title: 'Ciphertext', desc: 'Bloco cifrado de 64 bits.', detail: block.hex || '—' },
        ]}
      />
      <ToolPanel title="DES — um bloco">
        <div className="field-row">
          <label className="field">Bloco (16 hex = 8 bytes)
            <input className="mono" value={blockHex} onChange={(e) => setBlockHex(e.target.value)} />
          </label>
          <label className="field">Chave (16 hex = 8 bytes)
            <input className="mono" value={keyHex} onChange={(e) => setKeyHex(e.target.value)} />
          </label>
        </div>
        <div className="btn-row">
          <button className={mode === 'enc' ? 'btn-main active' : 'btn-main'} onClick={() => setMode('enc')}>Encriptar</button>
          <button className={mode === 'dec' ? 'btn-main active' : 'btn-main'} onClick={() => setMode('dec')}>Decriptar</button>
        </div>
        {block.error ? <p className="error">{block.error}</p> : (
          <>
            <ResultBox label={mode === 'enc' ? 'Ciphertext' : 'Plaintext'} value={block.hex.toUpperCase()} />
            <p className="hint">Vetor de teste FIPS: plaintext 0123456789ABCDEF + chave 133457799BBCDFF1 → <code>85E813540F0AB405</code></p>
            <details className="brute-force">
              <summary>Trace — valores de L e R por rodada</summary>
              <table className="trace-table">
                <thead><tr><th>rodada</th><th>subchave Kᵢ</th><th>Lᵢ</th><th>Rᵢ</th></tr></thead>
                <tbody>
                  {block.rounds.map((r) => (
                    <tr key={r.i}>
                      <td className="mono">{r.i}</td>
                      <td className="mono">{r.k.toUpperCase()}</td>
                      <td className="mono">{r.l.toUpperCase()}</td>
                      <td className="mono">{r.r.toUpperCase()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </>
        )}
      </ToolPanel>
      <ToolPanel title="DES em texto (modo ECB, PKCS#7)">
        <label className="field">Texto
          <input value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        {ecb && (
          <>
            <ResultBox label="Ciphertext (hex)" value={ecb.hex.toUpperCase()} />
            <ResultBox label="Decifrado" value={ecb.text} />
          </>
        )}
        <p className="hint">O ECB é mostrado para efeito didático: blocos iguais produzem blocos iguais (a famosa falha do "pinguim ECB").</p>
      </ToolPanel>
      <HistoryCard data={HISTORY.des} />
    </Section>
  )
}
