/**
 * Aba da Cifra de César: demo interativa, diagrama, trace e história.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { caesar } from '../crypto/classical.js'
import { HISTORY } from '../data/history.js'

export default function CaesarTab() {
  const [text, setText] = useState('VENI VIDI VICI')
  const [shift, setShift] = useState(3)
  const result = useMemo(() => caesar(text, shift), [text, shift])

  return (
    <Section
      title="Cifra de César"
      subtitle="a substituição por deslocamento usada por Júlio César"
    >
      <FlowDiagram
        stages={[
          { title: 'Letra do texto', desc: 'Somente A–Z são afetadas; o resto passa intacto.', detail: 'ex.: "A"' },
          { title: `Deslocamento de ${shift}`, desc: 'Cada letra avança N posições no alfabeto circular.', detail: '(posição + N) mod 26', highlight: true },
          { title: 'Letra cifrada', desc: 'Decifrar é aplicar o deslocamento inverso (26 − N).', detail: `ex.: "${text ? result.trace[0].out : '—'}"` },
        ]}
      />
      <ToolPanel title="Cifra de César — Ferramenta">
        <label className="field">
          Texto
          <textarea rows="3" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        <label className="field">
          Deslocamento: <strong>{shift}</strong>
          <input type="range" min="1" max="25" value={shift} onChange={(e) => setShift(+e.target.value)} />
        </label>
        <ResultBox label="Texto cifrado" value={result.output} />
        <ResultBox label="Decifrado (volta com shift −N)" value={caesar(result.output, 26 - (shift % 26)).output} />
        <div className="trace">
          {result.trace.slice(0, 40).map((t, i) => (
            <span className="trace-pair" key={i}>
              {t.in}→<b>{t.out}</b>
            </span>
          ))}
          {result.trace.length > 40 && <span className="trace-pair">…</span>}
        </div>
        <details className="brute-force">
          <summary>Força bruta — experimente todos os 25 deslocamentos</summary>
          <table>
            <tbody>
              {Array.from({ length: 25 }, (_, i) => (
                <tr key={i} className={i + 1 === shift ? 'highlight-row' : ''}>
                  <td className="mono">+{i + 1}</td>
                  <td className="mono">{caesar(result.output, 26 - ((i + 1) % 26)).output}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </ToolPanel>
      <HistoryCard data={HISTORY.caesar} />
    </Section>
  )
}
