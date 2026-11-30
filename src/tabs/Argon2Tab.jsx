/**
 * Aba Argon2: KDF memory-hard (RFC 9106) — matriz de blocos de 1 KiB preenchida
 * e reescrita com compressões baseadas em Blake2b; variantes d e id.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { argon2 } from '../crypto/argon2.js'
import { HISTORY } from '../data/history.js'

export default function Argon2Tab() {
  const [password, setPassword] = useState('password')
  const [salt, setSalt] = useState('somesalt')
  const [memory, setMemory] = useState(32)
  const [iterations, setIterations] = useState(3)
  const [lanes, setLanes] = useState(1)
  const [type, setType] = useState(2)

  const r = useMemo(() => {
    try {
      return argon2({ password, salt, memory, iterations, lanes, type })
    } catch (e) {
      return { error: e.message }
    }
  }, [password, salt, memory, iterations, lanes, type])

  return (
    <Section title="Argon2" subtitle="o hash de senhas que faz o atacante pagar em memória, não só em CPU">
      <p>
        Diferente dos hashes comuns, o Argon2 foi feito para ser <em>difícil de paralelizar em
        hardware</em>: ele aloca uma matriz de memória, preenche com blocos encadeados e depois a
        reescreve <em>t</em> vezes lendo posições pseudoaleatórias. Um atacante com mil GPUs ainda
        precisa da mesma memória por tentativa — o gargalo vira RAM, não clock. Esta demo usa
        memória pequena (produção usa ≥ 64 MiB); <strong>variante id recomendada</strong>.
      </p>
      <FlowDiagram
        stages={[
          { title: 'H₀', desc: 'Blake2b-512 de todos os parâmetros + senha + salt.', highlight: true },
          { title: 'Matriz m′ blocos', desc: 'Lanes × 4 fatias; 2 primeiros blocos de cada lane via H′(1024B).', detail: `${r?.blocks ?? '…'} blocos de 1 KiB` },
          { title: 'Preenchimento', desc: `B = G(anterior, referência) — índice J₁J₂ ${type === 0 ? 'depende dos dados (d)' : 'híbrido i/d (id)'}; repete ${iterations}×.`, highlight: true },
          { title: 'XOR da última coluna', desc: 'C = B[0][q−1] ⊕ … ⊕ B[p−1][q−1].' },
          { title: 'Tag', desc: 'H′(32B) de C → o hash final da senha.' },
        ]}
      />
      <ToolPanel title="Argon2 (RFC 9106, v1.3) — Ferramenta">
        <div className="field-row">
          <label className="field">Senha
            <input type="text" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <label className="field">Salt
            <input type="text" value={salt} onChange={(e) => setSalt(e.target.value)} />
          </label>
        </div>
        <div className="field-row">
          <label className="field">Memória: <strong>{memory} KiB</strong> (demo)
            <input type="range" min="8" max="64" step="8" value={memory} onChange={(e) => setMemory(+e.target.value)} />
          </label>
          <label className="field">Iterações: <strong>{iterations}</strong>
            <input type="range" min="1" max="4" value={iterations} onChange={(e) => setIterations(+e.target.value)} />
          </label>
          <label className="field">Lanes: <strong>{lanes}</strong>
            <input type="range" min="1" max="4" value={lanes} onChange={(e) => setLanes(+e.target.value)} />
          </label>
          <label className="field">Variante
            <select value={type} onChange={(e) => setType(+e.target.value)}>
              <option value={2}>Argon2id (recomendada)</option>
              <option value={0}>Argon2d (máx. resistência a trade-off)</option>
              <option value={1}>Argon2i (anti side-channel)</option>
            </select>
          </label>
        </div>
        {r.error ? <p className="error">{r.error}</p> : (
          <ResultBox
            label={`Tag (32 bytes) — m=${r.params.memory}KiB t=${iterations} p=${lanes} ${type === 2 ? 'id' : type === 1 ? 'i' : 'd'}`}
            value={r.tag}
          />
        )}
        <p className="hint">
          Formato usual em produção: <code>$argon2id$v=19$m=65536,t=3,p=4$&lt;salt&gt;$&lt;tag&gt;</code>.
          Esta demo limita memória/lanes para rodar no navegador em tempo real.
        </p>
      </ToolPanel>
      <HistoryCard data={HISTORY.argon2} />
    </Section>
  )
}
