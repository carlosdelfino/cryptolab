/**
 * Aba Enigma: simulador da Wehrmacht Enigma I — rotores I–V, refletores
 * UKW-B/C, ring settings e plugboard, com trace da janela de posições.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { enigma, ROTORS } from '../crypto/enigma.js'
import { HISTORY } from '../data/history.js'

const ROTOR_IDS = Object.keys(ROTORS)
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

function LetterSelect({ value, onChange, label }) {
  return (
    <label className="field">{label}
      <select value={value} onChange={(e) => onChange(+e.target.value)}>
        {LETTERS.split('').map((l, i) => <option key={l} value={i}>{l}</option>)}
      </select>
    </label>
  )
}

export default function EnigmaTab() {
  const [text, setText] = useState('HELLO WORLD')
  const [rotors, setRotors] = useState(['I', 'II', 'III'])
  const [positions, setPositions] = useState([0, 0, 0])
  const [rings, setRings] = useState([0, 0, 0])
  const [reflector, setReflector] = useState('B')
  const [plugboard, setPlugboard] = useState('')

  const r = useMemo(() => {
    try {
      return enigma(text, { rotors, positions, rings, reflector, plugboard })
    } catch (e) {
      return { error: e.message }
    }
  }, [text, rotors, positions, rings, reflector, plugboard])

  const setRotor = (i, v) => setRotors(rotors.map((x, j) => (j === i ? v : x)))
  const setPos = (i, v) => setPositions(positions.map((x, j) => (j === i ? v : x)))
  const setRing = (i, v) => setRings(rings.map((x, j) => (j === i ? v : x)))

  return (
    <Section title="Máquina Enigma" subtitle="a cifra eletromecânica que a Alemanha acreditava inquebrável">
      <p>
        A Enigma cifra uma letra por vez atravessando um circuito: plugboard → 3 rotores →
        refletor → rotores invertidos → plugboard. Como o refletor torna o circuito
        auto-recíproco, <strong>a mesma configuração cifra e decifra</strong> — e nenhuma letra
        pode se mapear nela mesma (a falha que os Aliados exploraram). A cada tecla os rotores
        avançam como um odômetro — com a famosa anomalia do "double-stepping" do rotor do meio.
      </p>
      <FlowDiagram
        stages={[
          { title: 'Tecla', desc: 'Letra do operador (ou da lâmpada no caminho inverso).' },
          { title: 'Steckerbrett', desc: 'Plugboard troca pares de letras antes e depois.', detail: plugboard || 'sem conexões' },
          { title: 'Rotores →', desc: 'Direito, meio, esquerdo — fiações diferentes, odômetro girando.', detail: `${rotors[2]} ${rotors[1]} ${rotors[0]}`, highlight: true },
          { title: 'Umkehrwalze', desc: 'Refletor devolve o sinal por outro caminho.', detail: `UKW-${reflector}` },
          { title: '← Rotores', desc: 'Retorno pelos rotores no sentido inverso.', highlight: true },
          { title: 'Lâmpada', desc: 'Letra cifrada acende — o rotor direito já avançou.' },
        ]}
      />
      <ToolPanel title="Enigma I — Simulador">
        <div className="field-row">
          {['Esquerdo', 'Meio', 'Direito'].map((lab, i) => (
            <label key={lab} className="field">Rotor {lab}
              <select value={rotors[i]} onChange={(e) => setRotor(i, e.target.value)}>
                {ROTOR_IDS.map((id) => (
                  <option key={id} value={id} disabled={rotors.includes(id) && rotors[i] !== id}>
                    {id} (entalhe {ROTORS[id].notch})
                  </option>
                ))}
              </select>
            </label>
          ))}
          <label className="field">Refletor
            <select value={reflector} onChange={(e) => setReflector(e.target.value)}>
              <option value="B">UKW-B</option>
              <option value="C">UKW-C</option>
            </select>
          </label>
        </div>
        <div className="field-row">
          {['Esq', 'Meio', 'Dir'].map((lab, i) => (
            <LetterSelect key={lab} label={`Posição ${lab}`} value={positions[i]} onChange={(v) => setPos(i, v)} />
          ))}
          {['Esq', 'Meio', 'Dir'].map((lab, i) => (
            <LetterSelect key={lab} label={`Ring ${lab}`} value={rings[i]} onChange={(v) => setRing(i, v)} />
          ))}
        </div>
        <label className="field">Plugboard (pares de letras, ex.: AZ BY CX)
          <input type="text" value={plugboard} onChange={(e) => setPlugboard(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))} placeholder="sem conexões" />
        </label>
        <label className="field">Mensagem
          <textarea rows="2" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        {r.error ? <p className="error">{r.error}</p> : (
          <>
            <ResultBox label="Sinal (a mesma configuração decifra)" value={r.output} />
            <details className="brute-force">
              <summary>Trace letra a letra — janela dos rotores</summary>
              <table className="trace-table">
                <thead>
                  <tr><th>Entrada</th><th>Janela (Esq-Meio-Dir)</th><th>Saída</th></tr>
                </thead>
                <tbody>
                  {r.trace.map((s, i) => (
                    <tr key={i}>
                      <td><code>{s.in}</code></td>
                      <td><code>{s.pos}</code></td>
                      <td><code><b>{s.out}</b></code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
            <p className="hint">
              Experimente: configure posição inicial ADV — ao avançar, observe o rotor do meio
              dar dois passos quando o direito cruza o entalhe V (double-stepping).
            </p>
          </>
        )}
      </ToolPanel>
      <HistoryCard data={HISTORY.enigma} />
    </Section>
  )
}
