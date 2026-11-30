/**
 * Aba Blockchain: derivação de chave pública secp256k1, endereços Bitcoin
 * (Base58Check) e Ethereum (EIP-55), assinatura/verificação ECDSA,
 * diagrama do pipeline e história.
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
  SECP256K1, derivePublicKey, encodePublicKey, bitcoinAddress,
  ethereumAddress, ecdsaSign, ecdsaVerify,
} from '../crypto/ecc.js'
import { sha256Bytes } from '../crypto/hashes.js'
import { utf8ToBytes, bytesToHex, hexToBytes, bytesToBigint } from '../crypto/encoding.js'
import { HISTORY } from '../data/history.js'

export default function BlockchainTab() {
  const [privHex, setPrivHex] = useState('1')
  const [msg, setMsg] = useState('transação de teste')

  const chain = useMemo(() => {
    try {
      const d = bytesToBigint(hexToBytes(privHex.padStart(2, '0'))) % SECP256K1.n
      const priv = d === 0n ? 1n : d
      const pub = derivePublicKey(priv)
      const pubComp = encodePublicKey(pub, true)
      const pubUncomp = encodePublicKey(pub, false)
      const btc = bitcoinAddress(pub, true)
      const eth = ethereumAddress(pub)
      return { priv, pub, pubComp, pubUncomp, btc, eth }
    } catch (e) {
      return { error: e.message }
    }
  }, [privHex])

  const sig = useMemo(() => {
    if (!chain.pub) return null
    const mh = sha256Bytes(utf8ToBytes(msg))
    const s = ecdsaSign(mh, chain.priv)
    const ok = ecdsaVerify(mh, s, chain.pub)
    return { mh, s, ok }
  }, [chain, msg])

  return (
    <Section
      title="Criptografia de Blockchain"
      subtitle="secp256k1 + ECDSA: como nascem endereços Bitcoin e Ethereum"
    >
      <FlowDiagram
        stages={[
          { title: 'Chave privada d', desc: 'Um inteiro de 256 bits — basta isso para possuir fundos.', detail: chain.priv ? chain.priv.toString(16).padStart(64, '0') : '—', highlight: true },
          { title: 'Chave pública Q = d·G', desc: 'Multiplicação escalar na curva secp256k1 (irreversível).', detail: chain.pub ? `x=${chain.pub.x.toString(16).slice(0, 20)}…` : '—' },
          { title: 'Bitcoin', desc: 'pubkey → SHA-256 → RIPEMD-160 → 0x00 ‖ hash → checksum → Base58Check.', detail: chain.btc || '—' },
          { title: 'Ethereum', desc: 'pubkey (65B, sem 0x04) → Keccak-256 → últimos 20 bytes → EIP-55.', detail: chain.eth || '—' },
        ]}
      />
      <ToolPanel title="Chave privada → Endereços">
        <label className="field">Chave privada (hex, até 64 chars)
          <input className="mono" value={privHex} onChange={(e) => setPrivHex(e.target.value)} />
        </label>
        <div className="btn-row">
          <button className="btn-main" onClick={() => {
            const buf = new Uint8Array(32)
            crypto.getRandomValues(buf)
            setPrivHex(bytesToHex(buf).replace(/^0+/, '') || '1')
          }}>Gerar chave aleatória</button>
        </div>
        {chain.error ? <p className="error">{chain.error}</p> : (
          <>
            <ResultBox label="Chave pública comprimida (33B)" value={bytesToHex(chain.pubComp)} />
            <ResultBox label="Chave pública não-comprimida (65B)" value={bytesToHex(chain.pubUncomp)} />
            <ResultBox label="Endereço Bitcoin (P2PKH)" value={chain.btc} />
            <ResultBox label="Endereço Ethereum (EIP-55)" value={chain.eth} />
            <p className="hint">Teste: chave privada <code>1</code> → Bitcoin <code>1BgGZ9tcN4rm9KBzDn7KprQz87SZ26SAMH</code> (o famoso endereço do gerador G).</p>
          </>
        )}
      </ToolPanel>
      <ToolPanel title="ECDSA — assinar e verificar">
        <label className="field">Mensagem
          <input value={msg} onChange={(e) => setMsg(e.target.value)} />
        </label>
        {sig && (
          <>
            <ResultBox label="SHA-256 da mensagem" value={bytesToHex(sig.mh)} />
            <ResultBox label="Assinatura (r, s)" value={`r = ${sig.s.r.toString(16)}\ns = ${sig.s.s.toString(16)}`} />
            <ResultBox label="Verificação" value={sig.ok ? '✓ assinatura válida — (u₁·G + u₂·Q).x ≡ r' : '✗ inválida'} />
          </>
        )}
      </ToolPanel>
      <HistoryCard data={HISTORY.ecdsa} />
      <HistoryCard data={HISTORY.btcAddress} />
      <HistoryCard data={HISTORY.ethAddress} />
    </Section>
  )
}
