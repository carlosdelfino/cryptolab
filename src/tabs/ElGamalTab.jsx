/**
 * Aba do ElGamal: geração de chaves, cifragem probabilística (c1, c2) e
 * decifragem, com diagrama de blocos e história.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { elgamalKeyPair, elgamalEncrypt, elgamalDecrypt, isPrime } from '../crypto/asymmetric.js'
import { utf8ToBytes, bytesToBigint, bigintToBytes } from '../crypto/encoding.js'
import { HISTORY } from '../data/history.js'

export default function ElGamalTab() {
  const [p, setP] = useState('97')
  const [g, setG] = useState('5')
  const [x, setX] = useState('23')
  const [k, setK] = useState('37')
  const [msg, setMsg] = useState('A')

  const r = useMemo(() => {
    try {
      const pb = BigInt(p)
      if (!isPrime(pb)) return { error: 'p precisa ser primo' }
      const keys = elgamalKeyPair(pb, BigInt(g), BigInt(x))
      const m = bytesToBigint(utf8ToBytes(msg))
      const enc = elgamalEncrypt(m, keys, BigInt(k))
      const dec = elgamalDecrypt(enc.c1, enc.c2, keys.x, pb)
      return {
        keys, m, enc,
        dec: new TextDecoder().decode(bigintToBytes(dec, Math.max(1, msg.length))),
      }
    } catch (e) {
      return { error: e.message }
    }
  }, [p, g, x, k, msg])

  return (
    <Section
      title="Cifra ElGamal"
      subtitle="o Diffie–Hellman reciclado como cifragem probabilística (1985)"
    >
      <FlowDiagram
        stages={[
          { title: 'Chave pública (p, g, y)', desc: 'y = gˣ mod p — x é o segredo privado.', detail: r.keys ? `y=${r.keys.y} (x=${r.keys.x})` : '—' },
          { title: 'Nonce efêmero k', desc: 'Um segredo novo por mensagem — mesmo texto, ciphertexts diferentes.', detail: `k=${k || '?'}`, highlight: true },
          { title: 'Ciphertext (c1, c2)', desc: 'c1 = gᵏ mod p; c2 = m·yᵏ mod p — a mensagem "escondida" na máscara DH.', detail: r.enc ? `c1=${r.enc.c1}, c2=${r.enc.c2}` : '—' },
          { title: 'Decifrar', desc: 'm = c2 · (c1ˣ)⁻¹ mod p — o destinatário remove a máscara com x.', detail: r.dec || '—' },
        ]}
      />
      <ToolPanel title="ElGamal — chaves e cifragem">
        <div className="field-row">
          <label className="field">p (primo)<input className="mono" value={p} onChange={(e) => setP(e.target.value)} /></label>
          <label className="field">g (gerador)<input className="mono" value={g} onChange={(e) => setG(e.target.value)} /></label>
          <label className="field">x (privada)<input className="mono" value={x} onChange={(e) => setX(e.target.value)} /></label>
          <label className="field">k (efêmero)<input className="mono" value={k} onChange={(e) => setK(e.target.value)} /></label>
        </div>
        <label className="field">Mensagem (texto curto)
          <input value={msg} onChange={(e) => setMsg(e.target.value)} />
        </label>
        {r.error ? <p className="error">{r.error}</p> : (
          <>
            <ResultBox label="Chave pública y = gˣ mod p" value={r.keys.y.toString()} />
            <ResultBox label="Ciphertext" value={`c1 = ${r.enc.c1}\nc2 = ${r.enc.c2}`} />
            <ResultBox label="Decifrado" value={r.dec} />
          </>
        )}
      </ToolPanel>
      <HistoryCard data={HISTORY.elgamal} />
    </Section>
  )
}
