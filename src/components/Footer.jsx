/**
 * Footer escuro (#1d192c) com menu de links, seguindo o tema do site.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React from 'react'

const LINKS = [
  { title: 'GitHub', url: 'http://www.github.com/CarlosDelfino' },
  { title: 'LinkedIn', url: 'http://linkedin.com/in/CarlosDelfino' },
  { title: 'Basicão da Eletrônica', url: 'https://basicaodaeletronica.com.br/' },
  { title: 'Fonte Chaveada', url: 'http://fontechaveada.com' },
  { title: 'Política de Privacidade', url: 'https://carlosdelfino.eti.br/privacidade/' },
]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <nav className="footer-menu">
          <ul>
            {LINKS.map((l) => (
              <li key={l.url}>
                <a href={l.url} target="_blank" rel="noreferrer">
                  {l.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="copyright">
          © {new Date().getFullYear()}{' '}
          <a href="https://carlosdelfino.eti.br">Carlos Delfino</a> — Laboratório
          de Criptografia powered by <a href="https://react.dev">React</a> +{' '}
          <a href="https://vite.dev">Vite</a> + GitHub Pages · Baseado no design
          de <a href="http://www.themefisher.com">Themefisher</a> (Airspace)
        </p>
      </div>
    </footer>
  )
}
