/**
 * Aba do AES-128: ferramenta por bloco com trace etapa a etapa das 10
 * rodadas (SubBytes → ShiftRows → MixColumns → AddRoundKey), diagrama e
 * história do concurso NIST.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { aesEncryptBlock } from '../crypto/aes.js'
import { hexToBytes, bytesToHex } from '../crypto/encoding.js'
import { HISTORY } from '../data/history.js'

function StateMatrix({ bytes }) {
  return (
    <div className="state-matrix">
      {[0, 1, 2, 3].map((r) => (
        <div className="state-row" key={r}>
          {[0, 1, 2, 3].map((c) => (
            <span className="state-cell mono" key={c}>
              {bytes[c * 4 + r].toString(16).padStart(2, '0')}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

export default function AesTab() {
  const [blockHex, setBlockHex] = useState('00112233445566778899aabbccddeeff')
  const [keyHex, setKeyHex] = useState('000102030405060708090a0b0c0d0e0f')
  const [round, setRound] = useState(1)

  const result = useMemo(() => {
    try {
      const b = hexToBytes(blockHex)
      const k = hexToBytes(keyHex)
      if (b.length !== 16 || k.length !== 16) return { error: 'Bloco e chave precisam ter exatos 16 bytes (32 hex)' }
      return aesEncryptBlock(b, k)
    } catch (e) {
      return { error: e.message }
    }
  }, [blockHex, keyHex])

  return (
    <Section
      title="AES — Advanced Encryption Standard"
      subtitle="o Rijndael belga, escolhido em concurso público do NIST"
    >
      <FlowDiagram
        stages={[
          { title: 'Estado 4×4 bytes', desc: 'O bloco de 128 bits vira uma matriz 4×4 (coluna-major).', detail: blockHex || '—' },
          { title: 'AddRoundKey(K₀)', desc: 'XOR byte a byte com a chave inicial.' },
          { title: '9 rodadas completas', desc: 'SubBytes (S-box GF(2⁸)) → ShiftRows → MixColumns → AddRoundKey.', highlight: true },
          { title: 'Rodada final (10)', desc: 'Sem MixColumns: SubBytes → ShiftRows → AddRoundKey.' },
          { title: 'Ciphertext', desc: '128 bits cifrados.', detail: result.output ? bytesToHex(result.output) : '—' },
        ]}
      />
      <ToolPanel title="AES-128 — um bloco">
        <div className="field-row">
          <label className="field">Bloco (32 hex)
            <input className="mono" value={blockHex} onChange={(e) => setBlockHex(e.target.value)} />
          </label>
          <label className="field">Chave (32 hex)
            <input className="mono" value={keyHex} onChange={(e) => setKeyHex(e.target.value)} />
          </label>
        </div>
        {result.error ? <p className="error">{result.error}</p> : (
          <>
            <ResultBox label="Ciphertext" value={bytesToHex(result.output)} />
            <p className="hint">Vetor FIPS-197: plaintext 001122…eeff + chave 000102…0f → <code>69c4e0d86a7b0430d8cdb78070b4c55a</code></p>
            <details className="brute-force" open>
              <summary>Trace — estado por etapa e por rodada</summary>
              <label className="field">Rodada:
                <select value={round} onChange={(e) => setRound(+e.target.value)}>
                  <option value={0}>0 — AddRoundKey inicial</option>
                  {result.rounds.slice(1).map((r) => (
                    <option key={r.round} value={r.round}>{r.round}</option>
                  ))}
                </select>
              </label>
              {round === 0 ? (
                <StateMatrix bytes={result.rounds[0].state} />
              ) : (
                (() => {
                  const r = result.rounds[round]
                  return (
                    <div className="aes-trace">
                      <div><span className="stage-label">SubBytes</span><StateMatrix bytes={r.subBytes} /></div>
                      <div><span className="stage-label">ShiftRows</span><StateMatrix bytes={r.shiftRows} /></div>
                      {r.mixColumns && <div><span className="stage-label">MixColumns</span><StateMatrix bytes={r.mixColumns} /></div>}
                      <div><span className="stage-label">AddRoundKey</span><StateMatrix bytes={r.addRoundKey} /></div>
                    </div>
                  )
                })()
              )}
            </details>
          </>
        )}
      </ToolPanel>
      <HistoryCard data={HISTORY.aes} />
    </Section>
  )
}
