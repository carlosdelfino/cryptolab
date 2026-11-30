/**
 * Aba de criptografia assimétrica: RSA (geração de chaves com primos
 * Miller–Rabin, cifrar/decifrar) e acordo Diffie–Hellman, com diagramas.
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
  randomPrime, rsaKeyPair, rsaEncrypt, rsaDecrypt, dhPublic, dhShared, isPrime,
} from '../crypto/asymmetric.js'
import { utf8ToBytes, bytesToBigint, bigintToBytes } from '../crypto/encoding.js'
import { HISTORY } from '../data/history.js'

export default function AsymmetricTab() {
  return (
    <Section
      title="Criptografia Assimétrica"
      subtitle="o salto de 1976: chave pública para todos, chave privada para você"
    >
      <RsaTool />
      <DhTool />
      <HistoryCard data={HISTORY.rsa} />
      <HistoryCard data={HISTORY.dh} />
    </Section>
  )
}

function RsaTool() {
  const [p, setP] = useState('61')
  const [q, setQ] = useState('53')
  const [msg, setMsg] = useState('A')

  const state = useMemo(() => {
    try {
      const pb = BigInt(p)
      const qb = BigInt(q)
      if (!isPrime(pb) || !isPrime(qb)) return { error: 'p e q precisam ser primos' }
      if (pb === qb) return { error: 'p e q precisam ser diferentes' }
      const keys = rsaKeyPair(pb, qb)
      const m = bytesToBigint(utf8ToBytes(msg))
      const c = rsaEncrypt(m, keys.e, keys.n)
      const back = rsaDecrypt(c, keys.d, keys.n)
      return { keys, m, c, back: new TextDecoder().decode(bigintToBytes(back, Math.max(1, msg.length))) }
    } catch (e) {
      return { error: e.message }
    }
  }, [p, q, msg])

  return (
    <>
      <FlowDiagram
        stages={[
          { title: 'Dois primos p, q', desc: 'Números grandes e aleatórios (aqui: pequenos para visualizar).', detail: `p=${p || '?'}, q=${q || '?'}` },
          { title: 'Chave pública', desc: 'n = p·q, e (expoente, tipicamente 65537).', detail: state.keys ? `n=${state.keys.n}, e=${state.keys.e}` : '—' },
          { title: 'Chave privada', desc: 'd = e⁻¹ mod φ(n) — só calculável com p e q.', detail: state.keys ? `φ(n)=${state.keys.phi}, d=${state.keys.d}` : '—' },
          { title: 'Cifrar / Decifrar', desc: 'c = mᵉ mod n; m = cᵈ mod n.', highlight: true, detail: state.c !== undefined ? `m=${state.m} → c=${state.c}` : '—' },
        ]}
      />
      <ToolPanel title="RSA — chaves e cifragem">
        <div className="field-row">
          <label className="field">p (primo)<input className="mono" value={p} onChange={(e) => setP(e.target.value)} /></label>
          <label className="field">q (primo)<input className="mono" value={q} onChange={(e) => setQ(e.target.value)} /></label>
        </div>
        <div className="btn-row">
          <button className="btn-main" onClick={() => { setP(randomPrime(16).toString()); setQ(randomPrime(16).toString()) }}>
            Gerar primos de 16 bits
          </button>
        </div>
        <label className="field">Mensagem (texto curto)
          <input value={msg} onChange={(e) => setMsg(e.target.value)} />
        </label>
        {state.error ? <p className="error">{state.error}</p> : (
          <>
            <ResultBox label="Chave pública (n, e)" value={`n = ${state.keys.n}\ne = ${state.keys.e}`} />
            <ResultBox label="Chave privada (d)" value={`d = ${state.keys.d}`} />
            <ResultBox label="Ciphertext c = mᵉ mod n" value={state.c.toString()} />
            <ResultBox label="Decifrado" value={state.back} />
          </>
        )}
      </ToolPanel>
    </>
  )
}

function DhTool() {
  const [p, setP] = useState('23')
  const [g, setG] = useState('5')
  const [a, setA] = useState('6')
  const [b, setB] = useState('15')

  const r = useMemo(() => {
    try {
      const pb = BigInt(p); const gb = BigInt(g); const ab = BigInt(a); const bb = BigInt(b)
      if (!isPrime(pb)) return { error: 'p precisa ser primo' }
      const A = dhPublic(gb, ab, pb)
      const B = dhPublic(gb, bb, pb)
      const sa = dhShared(B, ab, pb)
      const sb = dhShared(A, bb, pb)
      return { A, B, sa, sb }
    } catch (e) {
      return { error: e.message }
    }
  }, [p, g, a, b])

  return (
    <>
      <FlowDiagram
        stages={[
          { title: 'Parâmetros públicos (p, g)', desc: 'Todo mundo conhece — podem ser transmitidos abertamente.', detail: `p=${p || '?'}, g=${g || '?'}` },
          { title: 'Segredos privados a, b', desc: 'Alice escolhe a; Bob escolhe b — nunca revelados.', detail: `a=${a || '?'}, b=${b || '?'}` },
          { title: 'Públicos trocados', desc: 'A = gᵃ mod p → Bob; B = gᵇ mod p → Alice.', detail: r.A !== undefined ? `A=${r.A}, B=${r.B}` : '—' },
          { title: 'Segredo compartilhado', desc: 'Alice: Bᵃ mod p; Bob: Aᵇ mod p — mesmo valor!', highlight: true, detail: r.sa !== undefined ? `s=${r.sa} (ambos)` : '—' },
        ]}
      />
      <ToolPanel title="Diffie–Hellman — acordo de chave">
        <div className="field-row">
          <label className="field">p (primo)<input className="mono" value={p} onChange={(e) => setP(e.target.value)} /></label>
          <label className="field">g (gerador)<input className="mono" value={g} onChange={(e) => setG(e.target.value)} /></label>
          <label className="field">a (Alice)<input className="mono" value={a} onChange={(e) => setA(e.target.value)} /></label>
          <label className="field">b (Bob)<input className="mono" value={b} onChange={(e) => setB(e.target.value)} /></label>
        </div>
        {r.error ? <p className="error">{r.error}</p> : (
          <ResultBox
            label="Troca de chaves"
            value={`Alice envia A = ${r.A}   |   Bob envia B = ${r.B}\nAlice calcula s = Bᵃ mod p = ${r.sa}\nBob   calcula s = Aᵇ mod p = ${r.sb}\n${r.sa === r.sb ? '✓ mesmo segredo!' : '✗ divergiram'}`}
          />
        )}
      </ToolPanel>
    </>
  )
}
