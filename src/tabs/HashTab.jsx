/**
 * Aba de Hashes: um único texto gera todos os digests (estilo md5hashgenerator
 * / Dan's Tools), demo de efeito avalanche, diagramas Merkle–Damgård e esponja,
 * e cards de história por algoritmo.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { HASH_ALGOS, hash } from '../crypto/hashes.js'
import { utf8ToBytes } from '../crypto/encoding.js'
import { HISTORY } from '../data/history.js'

function countDiffBits(a, b) {
  let diff = 0
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const x = (a[i] ?? 0) ^ (b[i] ?? 0)
    for (let j = 0; j < 8; j++) if (x & (1 << j)) diff++
  }
  return diff
}

export default function HashTab() {
  const [text, setText] = useState('criptografia')
  const digests = useMemo(() => {
    const data = utf8ToBytes(text)
    return Object.fromEntries(
      Object.entries(HASH_ALGOS).map(([id, a]) => [id, { hex: hash(id, data), ...a }]),
    )
  }, [text])

  const avalanche = useMemo(() => {
    if (!text) return null
    const base = HASH_ALGOS.sha256.fn(utf8ToBytes(text))
    // inverte o primeiro bit do primeiro caractere
    const mutated = (String.fromCharCode(text.charCodeAt(0) ^ 1) + text.slice(1)) || ' '
    const other = HASH_ALGOS.sha256.fn(utf8ToBytes(mutated))
    return { mutated, a: base, b: other, diff: countDiffBits(base, other) }
  }, [text])

  return (
    <Section
      title="Funções de Hash"
      subtitle="impressões digitais irreversíveis — MD5, SHA, Keccak, RIPEMD"
    >
      <FlowDiagram
        stages={[
          { title: 'Mensagem de qualquer tamanho', desc: 'Texto, arquivo ou transação.', detail: `"${text || '…'}"` },
          { title: 'Padding + blocos', desc: 'Merkle–Damgård: 0x80, zeros e o comprimento; processa blocos de 512 bits.' },
          { title: 'Função de compressão iterada', desc: 'O estado acumula cada bloco com dezenas de rodadas de operações bit a bit.', highlight: true },
          { title: 'Digest de tamanho fixo', desc: '128 a 256 bits — mesma entrada, sempre mesmo digest; 1 bit diferente → avalanche.' },
        ]}
      />
      <p className="hint">
        SHA-3/Keccak usa outra estrutura — a <em>esponja</em>: o texto é
        "absorvido" num estado de 1600 bits permutado 24 vezes pelo Keccak-f e
        depois "espremido" para gerar o digest.
      </p>
      <ToolPanel title="Gerador de Hash — todos os algoritmos">
        <label className="field">
          Texto
          <textarea rows="3" value={text} onChange={(e) => setText(e.target.value)} />
        </label>
        {Object.values(digests).map((d) => (
          <ResultBox key={d.name} label={`${d.name} (${d.bits} bits) — ${d.status}`} value={d.hex} />
        ))}
      </ToolPanel>
      {avalanche && (
        <ToolPanel title="Efeito avalanche — SHA-256">
          <p className="hint">
            Mudando apenas o 1º bit do texto (<code>{text.slice(0, 1) || '∅'}</code> →{' '}
            <code>{avalanche.mutated.slice(0, 1)}</code>), <strong>{avalanche.diff}</strong> dos 256
            bits do digest mudam (~50% esperado):
          </p>
          <ResultBox label={`SHA-256("${text.slice(0, 40)}…")`} value={[...avalanche.a].map((b) => b.toString(16).padStart(2, '0')).join('')} />
          <ResultBox label={`SHA-256("${avalanche.mutated.slice(0, 40)}…")`} value={[...avalanche.b].map((b) => b.toString(16).padStart(2, '0')).join('')} />
        </ToolPanel>
      )}
      <HistoryCard data={HISTORY.md5} />
      <HistoryCard data={HISTORY.sha1} />
      <HistoryCard data={HISTORY.sha256} />
      <HistoryCard data={HISTORY.sha3_256} />
      <HistoryCard data={HISTORY.ripemd160} />
    </Section>
  )
}
