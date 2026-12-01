/**
 * Card de contexto histórico: criador, ano, instituições/empresas,
 * motivação ("por que foi criado"), base de pesquisa e onde é usado hoje.
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import React from 'react'

/**
 * @param {{ data: { title: string, year: string, creator: string, organizations: string, status: string, basedOn: string, why: string, usedIn: string, broken: string, breakPath: string } }} props
 */
export default function HistoryCard({ data }) {
  const broken = /quebrad|insegur|histórica|obfusca/i.test(data.status)
  return (
    <section className="history-card">
      <h3 className="history-title">
        História — {data.title}
        <span className={broken ? 'status-badge danger' : 'status-badge ok'}>{data.status}</span>
      </h3>
      <dl className="history-facts">
        <div>
          <dt>Criador</dt>
          <dd>{data.creator}</dd>
        </div>
        <div>
          <dt>Ano</dt>
          <dd>{data.year}</dd>
        </div>
        <div>
          <dt>Empresas / Instituições</dt>
          <dd>{data.organizations}</dd>
        </div>
      </dl>
      <h4>Por que foi desenvolvido</h4>
      <p>{data.why}</p>
      <h4>Em que pesquisa se baseia</h4>
      <p>{data.basedOn}</p>
      <h4>Onde é mais usado</h4>
      <p>{data.usedIn}</p>
      <h4>Já foi quebrado?</h4>
      <p>{data.broken}</p>
      <h4>O que é preciso para quebrá-lo</h4>
      <p>{data.breakPath}</p>
    </section>
  )
}
