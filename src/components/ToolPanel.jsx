/**
 * Painel de ferramenta no estilo DCode/Dan's Tools: caixa com título,
 * formulário de entrada e área de resultado destacada.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React from 'react'

/**
 * @param {{ title: string, children: React.ReactNode }} props
 */
export default function ToolPanel({ title, children }) {
  return (
    <div className="tool-panel">
      <div className="tool-head">
        <span className="tool-badge">⚿</span> {title}
      </div>
      <div className="tool-body">{children}</div>
    </div>
  )
}

/** Caixa de saída monoespaçada com rótulo e botão de copiar. */
export function ResultBox({ label, value }) {
  const copy = () => {
    try {
      navigator.clipboard.writeText(value)
    } catch {
      /* clipboard indisponível (http) — ignorar */
    }
  }
  return (
    <div className="result-box">
      <div className="result-label">
        {label}
        {value && (
          <button className="copy-btn" onClick={copy} title="Copiar">
            copiar
          </button>
        )}
      </div>
      <pre className="result-value">{value || '—'}</pre>
    </div>
  )
}

/** Seção com título h2 (uppercase, Roboto) + subtítulo itálico Volkhov. */
export function Section({ title, subtitle, children }) {
  return (
    <section className="lab-section">
      <div className="section-title">
        <h2>{title}</h2>
        {subtitle && <p className="section-sub">{subtitle}</p>}
      </div>
      {children}
    </section>
  )
}
