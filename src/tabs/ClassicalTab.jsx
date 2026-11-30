/**
 * Aba "Outras Clássicas": Atbash, ROT13, Transposição (Rail Fence) e Playfair
 * com sub-navegação interna no estilo de ferramentas do DCode.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { atbash, rot13, railFence, playfair } from '../crypto/classical.js'
import { HISTORY } from '../data/history.js'

const SUBS = [
  { id: 'atbash', label: 'Atbash' },
  { id: 'rot13', label: 'ROT13' },
  { id: 'railfence', label: 'Transposição' },
  { id: 'playfair', label: 'Playfair' },
]

export default function ClassicalTab() {
  const [sub, setSub] = useState('atbash')
  return (
    <Section
      title="Outras Cifras Clássicas"
      subtitle="substituição especular, auto-inversa, transposição e digrafos"
    >
      <ul className="subnav">
        {SUBS.map((s) => (
          <li key={s.id}>
            <button className={sub === s.id ? 'tablink active' : 'tablink'} onClick={() => setSub(s.id)}>
              {s.label}
            </button>
          </li>
        ))}
      </ul>
      {sub === 'atbash' && <AtbashTool />}
      {sub === 'rot13' && <Rot13Tool />}
      {sub === 'railfence' && <RailFenceTool />}
      {sub === 'playfair' && <PlayfairTool />}
    </Section>
  )
}

function AtbashTool() {
  const [text, setText] = useState('SHEMESH')
  const r = useMemo(() => atbash(text), [text])
  return (
    <>
      <FlowDiagram
        stages={[
          { title: 'Letra', desc: 'No alfabeto A–Z.', detail: 'posição i' },
          { title: 'Espelho', desc: 'A letra na posição i vira a de posição 25−i.', detail: 'A↔Z, B↔Y …', highlight: true },
          { title: 'Saída', desc: 'Auto-inversa: a mesma operação decifra.' },
        ]}
      />
      <ToolPanel title="Atbash — Ferramenta">
        <label className="field">Texto<textarea rows="2" value={text} onChange={(e) => setText(e.target.value)} /></label>
        <ResultBox label="Resultado" value={r.output} />
      </ToolPanel>
      <HistoryCard data={HISTORY.atbash} />
    </>
  )
}

function Rot13Tool() {
  const [text, setText] = useState('guvf vf n fcbvyre')
  const r = useMemo(() => rot13(text), [text])
  return (
    <>
      <FlowDiagram
        stages={[
          { title: 'Letra', desc: 'César com deslocamento fixo.' },
          { title: '+13', desc: 'Metade do alfabeto — aplicar de novo desfaz.', detail: '(i + 13) mod 26', highlight: true },
          { title: 'Saída', desc: 'Auto-inversa: ROT13(ROT13(x)) = x.' },
        ]}
      />
      <ToolPanel title="ROT13 — Ferramenta">
        <label className="field">Texto<textarea rows="2" value={text} onChange={(e) => setText(e.target.value)} /></label>
        <ResultBox label="ROT13" value={r.output} />
      </ToolPanel>
      <HistoryCard data={HISTORY.rot13} />
    </>
  )
}

function RailFenceTool() {
  const [text, setText] = useState('WE ARE DISCOVERED FLEE AT ONCE')
  const [rails, setRails] = useState(3)
  const [decrypt, setDecrypt] = useState(false)
  const r = useMemo(() => {
    try {
      return railFence(text, Math.max(2, rails), decrypt)
    } catch (e) {
      return { error: e.message }
    }
  }, [text, rails, decrypt])
  return (
    <>
      <FlowDiagram
        stages={[
          { title: 'Escrita em zigue-zague', desc: `Letras distribuídas sobre ${rails} trilhos alternando direção.`, highlight: true },
          { title: 'Leitura por trilho', desc: 'Concatena linha a linha — só a ordem muda.' },
          { title: 'Ciphertext', desc: 'Mesmas letras, posições embaralhadas.' },
        ]}
      />
      <ToolPanel title="Rail Fence — Ferramenta">
        <label className="field">Texto<textarea rows="2" value={text} onChange={(e) => setText(e.target.value)} /></label>
        <label className="field">Trilhos: <strong>{rails}</strong>
          <input type="range" min="2" max="6" value={rails} onChange={(e) => setRails(+e.target.value)} />
        </label>
        <label className="field-inline">
          <input type="checkbox" checked={decrypt} onChange={(e) => setDecrypt(e.target.checked)} /> Decifrar
        </label>
        {r.error ? <p className="error">{r.error}</p> : (
          <>
            <pre className="grid-preview">{r.grid.map((row) => row.join(' ')).join('\n')}</pre>
            <ResultBox label="Resultado" value={r.output} />
          </>
        )}
      </ToolPanel>
      <HistoryCard data={HISTORY.railfence} />
    </>
  )
}

function PlayfairTool() {
  const [text, setText] = useState('HIDETHEGOLD')
  const [key, setKey] = useState('MONARCHY')
  const [decrypt, setDecrypt] = useState(false)
  const r = useMemo(() => {
    try {
      return playfair(text, key, decrypt)
    } catch (e) {
      return { error: e.message }
    }
  }, [text, key, decrypt])
  return (
    <>
      <FlowDiagram
        stages={[
          { title: 'Grade 5×5', desc: 'Alfabeto (sem J) ordenado pela palavra-chave.', detail: `chave "${key || '?'}"` },
          { title: 'Pares de letras', desc: 'Texto dividido em digrafos; repetidas separam com X.', highlight: true },
          { title: 'Regras', desc: 'Mesma linha → próxima coluna; mesma coluna → linha abaixo; retângulo → troca coluna.' },
          { title: 'Ciphertext', desc: 'Frequência de letras isoladas destruída.' },
        ]}
      />
      <ToolPanel title="Playfair — Ferramenta">
        <label className="field">Texto<textarea rows="2" value={text} onChange={(e) => setText(e.target.value)} /></label>
        <label className="field">Palavra-chave
          <input type="text" value={key} onChange={(e) => setKey(e.target.value)} />
        </label>
        <label className="field-inline">
          <input type="checkbox" checked={decrypt} onChange={(e) => setDecrypt(e.target.checked)} /> Decifrar
        </label>
        {r.error ? <p className="error">{r.error}</p> : (
          <>
            <div className="square5">
              {r.square.map((c, i) => (
                <span key={i} className="square-cell">{c}</span>
              ))}
            </div>
            <div className="trace">
              {r.pairs.map((p, i) => (
                <span key={i} className="trace-pair">{p.in}→<b>{p.out}</b></span>
              ))}
            </div>
            <ResultBox label="Resultado" value={r.output} />
          </>
        )}
      </ToolPanel>
      <HistoryCard data={HISTORY.playfair} />
    </>
  )
}
