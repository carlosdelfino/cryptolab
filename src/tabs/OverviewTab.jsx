/**
 * Aba de visão geral: o que o laboratório contém e como usar.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React from 'react'
import { Section } from '../components/ToolPanel.jsx'
import FlowDiagram from '../components/FlowDiagram.jsx'

const GROUPS = [
  { tab: 'César / Vigenère / Outras Clássicas', desc: 'Substituição e transposição à mão: a base histórica de tudo.', tag: 'Clássicas' },
  { tab: 'DES', desc: 'A rede de Feistel da IBM/NSA que padronizou a cifragem em bloco (1977).', tag: 'Simétricas' },
  { tab: 'AES', desc: 'O Rijndael — padrão mundial desde 2001, rodada a rodada visível.', tag: 'Simétricas' },
  { tab: 'Hashes', desc: 'MD5, SHA-1, SHA-256, Keccak-256, RIPEMD-160: digite e compare todos.', tag: 'Hashes' },
  { tab: 'RSA & DH', desc: 'Chave pública: fatoração (RSA) e logaritmo discreto (Diffie–Hellman).', tag: 'Assimétricas' },
  { tab: 'ElGamal', desc: 'Cifragem probabilística derivada do Diffie–Hellman (1985).', tag: 'Assimétricas' },
  { tab: 'Blockchain', desc: 'secp256k1, ECDSA, endereço Bitcoin (Base58Check) e Ethereum (Keccak/EIP-55).', tag: 'Blockchain' },
]

export default function OverviewTab() {
  return (
    <Section
      title="Laboratório de Criptografia"
      subtitle="uma visita guiada e interativa aos algoritmos que protegem a informação"
    >
      <p>
        Esta página é um laboratório didático: cada aba contém uma{' '}
        <strong>ferramenta interativa</strong> (inspirada em sites de referência como{' '}
        <a href="https://www.dcode.fr/" target="_blank" rel="noreferrer">DCode</a> e{' '}
        <em>md5hashgenerator</em>), um <strong>diagrama de blocos</strong> dos
        estágios internos do algoritmo e um <strong>card de história</strong> com
        criador, empresas envolvidas, motivação e onde o método é usado hoje.
      </p>
      <p>
        Todos os algoritmos são implementados em JavaScript puro, direto nesta
        página — nenhum dado sai do seu navegador. O código propositalmente
        expõe os passos intermediários (subchaves, rodadas, estados) para que
        você veja <em>como</em> a transformação acontece.
      </p>
      <div className="card-grid">
        {GROUPS.map((g) => (
          <div className="feature-card" key={g.tab}>
            <span className="feature-tag">{g.tag}</span>
            <h3>{g.tab}</h3>
            <p>{g.desc}</p>
          </div>
        ))}
      </div>
      <h3>Como um algoritmo criptográfico é organizado</h3>
      <FlowDiagram
        stages={[
          { title: 'Entrada (plaintext / mensagem)', desc: 'O dado aberto que se quer proteger ou resumir.' },
          { title: 'Transformações iteradas', desc: 'Rodadas de substituição, permutação e mistura com a chave — "confusão e difusão" de Shannon (1949).' },
          { title: 'Saída (ciphertext / digest)', desc: 'Resultado ininteligível sem a chave — ou uma impressão digital irreversível do conteúdo.' },
        ]}
      />
      <p className="note">
        ⚠ Aviso: as implementações aqui são educacionais — para produção use
        bibliotecas auditadas (WebCrypto, libsodium, OpenSSL).
      </p>
    </Section>
  )
}
