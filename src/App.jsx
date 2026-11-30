/**
 * Componente raiz: header, hero, barra de abas e conteúdo de cada aba,
 * reproduzindo o layout do site carlosdelfino.github.com (tema Airspace).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React, { useState } from 'react'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import Footer from './components/Footer.jsx'
import AdBanner from './components/AdBanner.jsx'
import OverviewTab from './tabs/OverviewTab.jsx'
import CaesarTab from './tabs/CaesarTab.jsx'
import VigenereTab from './tabs/VigenereTab.jsx'
import ClassicalTab from './tabs/ClassicalTab.jsx'
import EnigmaTab from './tabs/EnigmaTab.jsx'
import DesTab from './tabs/DesTab.jsx'
import AesTab from './tabs/AesTab.jsx'
import StreamTab from './tabs/StreamTab.jsx'
import HashTab from './tabs/HashTab.jsx'
import Argon2Tab from './tabs/Argon2Tab.jsx'
import AsymmetricTab from './tabs/AsymmetricTab.jsx'
import ElGamalTab from './tabs/ElGamalTab.jsx'
import Ed25519Tab from './tabs/Ed25519Tab.jsx'
import BlockchainTab from './tabs/BlockchainTab.jsx'
import ZkpTab from './tabs/ZkpTab.jsx'
import TimelineTab from './tabs/TimelineTab.jsx'

const TABS = [
  { id: 'visao', label: 'Visão Geral', component: OverviewTab },
  { id: 'cesar', label: 'César', component: CaesarTab },
  { id: 'vigenere', label: 'Vigenère', component: VigenereTab },
  { id: 'classicas', label: 'Outras Clássicas', component: ClassicalTab },
  { id: 'enigma', label: 'Enigma', component: EnigmaTab },
  { id: 'des', label: 'DES', component: DesTab },
  { id: 'aes', label: 'AES', component: AesTab },
  { id: 'fluxo', label: 'RC4 & ChaCha20', component: StreamTab },
  { id: 'hashes', label: 'Hashes', component: HashTab },
  { id: 'argon2', label: 'Argon2', component: Argon2Tab },
  { id: 'assimetrica', label: 'RSA & DH', component: AsymmetricTab },
  { id: 'elgamal', label: 'ElGamal', component: ElGamalTab },
  { id: 'ed25519', label: 'Ed25519', component: Ed25519Tab },
  { id: 'blockchain', label: 'Blockchain', component: BlockchainTab },
  { id: 'zk', label: 'Conhecimento Zero', component: ZkpTab },
  { id: 'timeline', label: 'Linha do Tempo', component: TimelineTab },
]

/**
 * Aplicação com navegação por abas (estado local, sem router —
 * a página é uma ferramenta única estilo DCode).
 */
export default function App() {
  const [active, setActive] = useState('visao')
  const Active = TABS.find((t) => t.id === active).component
  return (
    <>
      <Header />
      <Hero />
      <nav className="tabbar">
        <div className="container">
          <ul className="tabnav">
            {TABS.map((t) => (
              <li key={t.id}>
                <button
                  className={active === t.id ? 'tablink active' : 'tablink'}
                  onClick={() => {
                    setActive(t.id)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                >
                  {t.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <main className="main-content container">
        <Active />
        <AdBanner />
      </main>
      <Footer />
    </>
  )
}
