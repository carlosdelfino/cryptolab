/**
 * Aba da Cifra de Vigenère: demo com palavra-chave, trace letra a letra,
 * diagrama e história.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { vigenere } from '../crypto/classical.js'
import { HISTORY } from '../data/history.js'

export default function VigenereTab() {
  const [text, setText] = useState('ATACAR AO AMANHECER')
  const [key, setKey] = useState('LIMAO')
  const [decrypt, setDecrypt] = useState(false)
  const result = useMemo(() => {
    try {
      return vigenere(text, key, decrypt)
    } catch (e) {
      return { error: e.message }
    }
  }, [text, key, decrypt])

  return (
    <Section
      title="Cifra de Vigenère"
      subtitle="a cifra polialfabética que resistiu 300 anos à criptoanálise"
    >
      <FlowDiagram
        stages={[
          { title: 'Texto + palavra-chave', desc: 'A chave repete sobre o texto; cada letra-chave define um deslocamento.', detail: `chave "${key || '?'}" → repete` },
          { title: 'Tabula recta', desc: 'N Césares diferentes, um por letra-chave — a frequência de letras se dilui.', detail: 'letra = f(linha texto, coluna chave)', highlight: true },
          { title: 'Ciphertext', desc: 'A mesma letra do texto pode virar letras diferentes no cifrado.', detail: 'ex.: "AAA" vira "LIM" com LIMAO' },
        ]}
      />
      <ToolPanel title="Vigenère — Ferramenta">
        <label className="field">
          Texto
          <textarea rows="3" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <label className="field">
          Palavra-chave
          <input type="text" value={key} onChange={(e) => setKey(e.target.value)} placeholder="ex.: LIMAO" />
        </label>
        <label className="field-inline">
          <input type="checkbox" checked={decrypt} onChange={(e) => setDecrypt(e.target.checked)} /> Decifrar
        </label>
        {result.error ? (
          <p className="error">{result.error}</p>
        ) : (
          <>
            <ResultBox label={decrypt ? 'Texto decifrado' : 'Texto cifrado'} value={result.output} />
            <table className="trace-table">
              <thead>
                <tr><th>texto</th><th>chave</th><th>shift</th><th>saída</th></tr>
              </thead>
              <tbody>
                {result.trace.filter((t) => t.key).slice(0, 30).map((t, i) => (
                  <tr key={i}>
                    <td className="mono">{t.in}</td>
                    <td className="mono">{t.key}</td>
                    <td className="mono">+{t.shift}</td>
                    <td className="mono"><b>{t.out}</b></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </ToolPanel>
      <HistoryCard data={HISTORY.vigenere} />
    </Section>
  )
}
