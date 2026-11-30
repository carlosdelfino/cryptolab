/**
 * Diagrama de blocos SVG/CSS que mostra os estágios de um processo
 * criptográfico (caixas com título, descrição e detalhe, ligadas por setas).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React from 'react'

/**
 * @param {{ stages: { title: string, desc?: string, detail?: string, highlight?: boolean }[], vertical?: boolean }} props
 * `stages` lista os blocos; `highlight` pinta o estágio com a cor de destaque.
 */
export default function FlowDiagram({ stages, vertical = true }) {
  return (
    <div className={vertical ? 'flow-diagram' : 'flow-diagram horizontal'}>
      {stages.map((s, i) => (
        <React.Fragment key={i}>
          <div className={s.highlight ? 'flow-node highlight' : 'flow-node'}>
            <div className="flow-title">{s.title}</div>
            {s.desc && <div className="flow-desc">{s.desc}</div>}
            {s.detail && <div className="flow-detail mono">{s.detail}</div>}
          </div>
          {i < stages.length - 1 && <div className="flow-arrow" aria-hidden>▼</div>}
        </React.Fragment>
      ))}
    </div>
  )
}
