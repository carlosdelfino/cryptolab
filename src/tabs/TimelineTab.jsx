/**
 * Aba Linha do Tempo: marcos da história da criptografia, do Egito
 * antigo à criptografia pós-quântica.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React from 'react'
import { Section } from '../components/ToolPanel.jsx'
import { TIMELINE } from '../data/history.js'

export default function TimelineTab() {
  return (
    <Section
      title="Linha do Tempo da Criptografia"
      subtitle="quatro mil anos de segredos — do Egito aos computadores quânticos"
    >
      <ol className="timeline">
        {TIMELINE.map((t, i) => (
          <li key={i} className="timeline-item">
            <span className="timeline-year">{t.year}</span>
            <div className="timeline-body">
              <h4>{t.title}</h4>
              <p>{t.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  )
}
