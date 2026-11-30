/**
 * Aba Ed25519: derivação de chave (seed → SHA-512 → clamp → a·B), assinatura
 * EdDSA determinística e verificação — RFC 8032.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useMemo, useState } from 'react'
import ToolPanel, { Section, ResultBox } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'
import HistoryCard from '../components/HistoryCard.jsx'
import { ed25519Keygen, ed25519Sign, ed25519Verify } from '../crypto/ed25519.js'
import { utf8ToBytes, bytesToHex } from '../crypto/encoding.js'
import { HISTORY } from '../data/history.js'

const SEED0 = '9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60'

export default function Ed25519Tab() {
  const [seedHex, setSeedHex] = useState(SEED0)
  const [message, setMessage] = useState('')
  const [verifySig, setVerifySig] = useState('')
  const [verifyMsg, setVerifyMsg] = useState('')

  const keys = useMemo(() => {
    try {
      return ed25519Keygen(seedHex)
    } catch (e) {
      return { error: e.message }
    }
  }, [seedHex])

  const sig = useMemo(() => {
    if (keys?.error) return null
    try {
      return ed25519Sign(utf8ToBytes(message), seedHex)
    } catch {
      return null
    }
  }, [keys, message, seedHex])

  const verify = useMemo(() => {
    const s = verifySig || sig?.signature
    if (!s || keys?.error) return null
    try {
      return ed25519Verify(utf8ToBytes(verifyMsg || message), s, keys.publicKeyHex)
    } catch {
      return { valid: false }
    }
  }, [verifySig, verifyMsg, sig, keys, message])

  const randomSeed = () => {
    const b = new Uint8Array(32)
    crypto.getRandomValues(b)
    setSeedHex(bytesToHex(b))
  }

  return (
    <Section title="Ed25519" subtitle="assinatura digital EdDSA sobre a curva twisted Edwards 25519 — padrão moderno do SSH, Signal e Solana">
      <p>
        O EdDSA corrige a maior fragilidade prática do ECDSA: o nonce <em>r</em> não vem de
        aleatoriedade — é derivado deterministicamente de SHA-512(prefixo‖mensagem), impossível
        de repetir por acidente. A curva usa coordenadas estendidas sobre F<sub>2²⁵⁵−19</sub> e
        foi escolhida sem espaço para backdoors ("nothing up my sleeve").
      </p>
      <FlowDiagram
        stages={[
          { title: 'Seed (32B)', desc: 'Chave privada = apenas 32 bytes aleatórios.' },
          { title: 'SHA-512', desc: 'h = SHA-512(seed): metade vira escalar (clamp), metade vira prefixo do nonce.', highlight: true },
          { title: 'A = a·B', desc: 'Multiplicação escalar na curva → chave pública (32B).', highlight: true },
          { title: 'Assinatura (R,S)', desc: 'r = SHA-512(prefixo‖msg); R = r·B; S = r + k·a, k = SHA-512(R‖A‖msg).' },
          { title: 'Verificação', desc: 'Checa S·B = R + k·A — sem revelar a.' },
        ]}
      />
      <ToolPanel title="Ed25519 — Ferramenta">
        <label className="field">Seed (hex, 64 chars)
          <input type="text" value={seedHex} onChange={(e) => setSeedHex(e.target.value)} />
        </label>
        <div className="btn-row">
          <button className="btn-main" onClick={randomSeed}>Seed aleatória</button>
        </div>
        {keys?.error ? <p className="error">{keys.error}</p> : (
          <ResultBox label="Chave pública (hex)" value={keys?.publicKeyHex || ''} />
        )}
        <label className="field">Mensagem a assinar
          <textarea rows="2" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="deixe vazio para assinar mensagem vazia" />
        </label>
        {sig && (
          <>
            <ResultBox label="R (compromisso do nonce, 32B)" value={sig.R} />
            <ResultBox label="Assinatura completa R‖S (64B)" value={sig.signature} />
          </>
        )}
        <div className="field-row">
          <label className="field">Verificar assinatura (hex — vazio = a gerada acima)
            <input type="text" value={verifySig} onChange={(e) => setVerifySig(e.target.value)} />
          </label>
          <label className="field">Verificar mensagem (vazio = a mesma)
            <input type="text" value={verifyMsg} onChange={(e) => setVerifyMsg(e.target.value)} />
          </label>
        </div>
        {verify && (
          <ResultBox
            label="Verificação S·B = R + k·A"
            value={verify.valid ? '✓ Assinatura VÁLIDA' : '✗ Assinatura INVÁLIDA (mensagem, chave ou assinatura não conferem)'}
          />
        )}
        <p className="hint">
          Vetor oficial RFC 8032 teste 1: a seed padrão gera a pública d75a98…511a e, com
          mensagem vazia, a assinatura e5564300…100b.
        </p>
      </ToolPanel>
      <HistoryCard data={HISTORY.ed25519} />
    </Section>
  )
}
