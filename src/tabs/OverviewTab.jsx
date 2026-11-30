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
  { tab: 'Enigma', desc: 'A máquina de rotores da 2ª Guerra: plugboard, rotores I–V e o odômetro com double-stepping.', tag: 'Clássicas' },
  { tab: 'DES', desc: 'A rede de Feistel da IBM/NSA que padronizou a cifragem em bloco (1977).', tag: 'Simétricas' },
  { tab: 'AES', desc: 'O Rijndael — padrão mundial desde 2001, rodada a rodada visível.', tag: 'Simétricas' },
  { tab: 'RC4 & ChaCha20', desc: 'Cifras de fluxo: do S-box de 256 bytes do RC4 aos quarter-rounds do ChaCha20.', tag: 'Simétricas' },
  { tab: 'Hashes', desc: 'MD5, SHA-1, SHA-256, Keccak-256, RIPEMD-160: digite e compare todos.', tag: 'Hashes' },
  { tab: 'Argon2', desc: 'Hash de senhas memory-hard — vencedor da Password Hashing Competition.', tag: 'KDF' },
  { tab: 'RSA & DH', desc: 'Chave pública: fatoração (RSA) e logaritmo discreto (Diffie–Hellman).', tag: 'Assimétricas' },
  { tab: 'ElGamal', desc: 'Cifragem probabilística derivada do Diffie–Hellman (1985).', tag: 'Assimétricas' },
  { tab: 'Ed25519', desc: 'Assinatura EdDSA sobre Curve25519 — nonce determinístico, sem risco de backdoor.', tag: 'Assinaturas' },
  { tab: 'Blockchain', desc: 'secp256k1, ECDSA, endereço Bitcoin (Base58Check) e Ethereum (Keccak/EIP-55).', tag: 'Blockchain' },
  { tab: 'Conhecimento Zero', desc: 'Protocolo de Schnorr: prove que conhece o segredo sem revelá-lo — base dos ZK-rollups.', tag: 'ZK-Proofs' },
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
