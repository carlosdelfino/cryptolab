/**
 * Aba Provas de Conhecimento Zero: protocolo de identificação de Schnorr —
 * Peggy prova que conhece x em y = g^x mod p sem revelá-lo. Grupo didático
 * pequeno (p=23, q=11, g=4) para todos os valores caberem na tela.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import {
  schnorrPublic, schnorrCommit, schnorrRespond, schnorrVerify, schnorrChallenge,
  ZKP_P, ZKP_Q, ZKP_G,
} from '../crypto/zkp.js'
import { HISTORY } from '../data/history.js'

const rand = (n) => 1n + (BigInt(Math.floor(Math.random() * 100000)) % n)

export default function ZkpTab() {
  const [x, setX] = useState(5)
  const [r, setR] = useState(7)
  const [fiatShamir, setFiatShamir] = useState(true)
  const [context, setContext] = useState('eu sou dono da chave')
  const [cManual, setCManual] = useState(2)
  const [cheat, setCheat] = useState(false)

  const y = schnorrPublic(BigInt(x))
  const t = schnorrCommit(BigInt(r))
  const c = useMemo(
    () => (fiatShamir ? schnorrChallenge(t, y, context) : BigInt(cManual)),
    [fiatShamir, t, y, context, cManual],
  )
  const s = cheat ? rand(ZKP_Q) : schnorrRespond(BigInt(r), c, BigInt(x))
  const check = schnorrVerify(t, c, s, y)

  return (
    <Section title="Provas de Conhecimento Zero" subtitle="convença alguém de que você conhece um segredo — sem revelar absolutamente nada dele">
      <p>
        Peggy quer provar a Victor que conhece <em>x</em> tal que <strong>y = g<sup>x</sup> mod p</strong>,
        sem que Victor aprenda x nem possa repetir a prova se passando por ela. O protocolo sigma
        de Schnorr faz isso em três mensagens. O grupo aqui é didático e minúsculo
        (p={ZKP_P.toString()}, q={ZKP_Q.toString()}, g={ZKP_G.toString()}) para você acompanhar cada número —
        em produção o grupo é gigante (curvas elípticas).
      </p>
      <FlowDiagram
        stages={[
          { title: 'Peggy: compromisso', desc: 'Sorteia r secreto, envia t = gʳ mod p a Victor.', detail: `t = ${t}`, highlight: true },
          { title: 'Victor: desafio', desc: fiatShamir ? 'Fiat–Shamir: c = SHA-256(g,y,t,contexto) — sem interação.' : 'Victor sorteia c e envia a Peggy.', detail: `c = ${c}` },
          { title: 'Peggy: resposta', desc: 's = r + c·x mod q — mistura o compromisso com o segredo.', detail: `s = ${s}`, highlight: true },
          { title: 'Victor: verificação', desc: 'Checa gˢ = t·yᶜ mod p. Nunca viu r nem x.' },
        ]}
      />
      <ToolPanel title="Protocolo de Schnorr — Simulador">
        <div className="field-row">
          <label className="field">Segredo de Peggy x: <strong>{x}</strong> (Victor nunca vê)
            <input type="range" min="1" max="10" value={x} onChange={(e) => setX(+e.target.value)} />
          </label>
          <label className="field">Nonce r: <strong>{r}</strong>
            <input type="range" min="1" max="10" value={r} onChange={(e) => setR(+e.target.value)} />
          </label>
        </div>
        <ResultBox label="Chave pública y = gˣ mod p (visível a todos)" value={`${y}`} />
        <ResultBox label="Compromisso t = gʳ mod p" value={`${t}`} />
        <label className="field-inline">
          <input type="checkbox" checked={fiatShamir} onChange={(e) => setFiatShamir(e.target.checked)} />
          Fiat–Shamir: desafio c derivado por hash (não-interativo → vira assinatura)
        </label>
        {fiatShamir ? (
          <label className="field">Contexto/mensagem ligada à prova
            <input type="text" value={context} onChange={(e) => setContext(e.target.value)} />
          </label>
        ) : (
          <label className="field">Desafio de Victor c: <strong>{cManual}</strong>
            <input type="range" min="0" max="10" value={cManual} onChange={(e) => setCManual(+e.target.value)} />
          </label>
        )}
        <ResultBox label="Desafio c" value={`${c}`} />
        <label className="field-inline">
          <input type="checkbox" checked={cheat} onChange={(e) => setCheat(e.target.checked)} />
          Peggy tenta trapacear — responde s aleatório sem conhecer x
        </label>
        <ResultBox label="Resposta s = r + c·x mod q" value={`${s}`} />
        <ResultBox
          label={`Verificação: gˢ = ${check.lhs}  vs  t·yᶜ = ${check.rhs} (mod ${ZKP_P})`}
          value={check.valid
            ? '✓ Prova aceita — Victor tem certeza de que Peggy conhece x (e aprendeu nada sobre ele).'
            : '✗ Prova rejeitada — sem conhecer x (ou com r/s errados), os lados não batem.'}
        />
        <p className="hint">
          Por que é "conhecimento zero"? Victor só vê (t, c, s). Ele mesmo poderia gerar trios
          falsos sorteando s primeiro e definindo t = gˢ·y⁻ᶜ — logo a transcrição não revela x.
          Por que é segura? Responder a dois desafios c₁ ≠ c₂ com o mesmo t revela x —
          quem não sabe x só acerta o desafio por sorte (1 em q).
        </p>
      </ToolPanel>
      <HistoryCard data={HISTORY.zkp} />
    </Section>
  )
}
