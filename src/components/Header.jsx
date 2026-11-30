/**
 * Header branco com navbar, espelhando o tema Airspace do site principal.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React from 'react'

const NAV = [
  { title: 'Postagens', url: 'https://carlosdelfino.eti.br/postagens/' },
  { title: 'Sobre Mim', url: 'https://carlosdelfino.eti.br/sobre_mim/' },
  { title: 'Certificados', url: 'https://carlosdelfino.eti.br/certificados/' },
  { title: 'Cursos', url: 'https://carlosdelfino.eti.br/cursoarduino/' },
]

export default function Header() {
  return (
    <header className="site-header">
      <div className="container nav-row">
        <a className="brand" href="https://carlosdelfino.eti.br/">
          <span className="brand-name">Carlos Delfino</span>
          <span className="brand-sub">Web 3.0, Blockchain e Tokenização</span>
        </a>
        <nav className="main-nav">
          <ul>
            {NAV.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noreferrer">
                  {l.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
