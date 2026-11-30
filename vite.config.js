/**
 * Configuração do Vite para o Laboratório de Criptografia.
 * `base: './'` gera caminhos de assets relativos, permitindo que a build
 * funcione em qualquer subpath do GitHub Pages (ex.: /<repo>/).
 *
 * Author:  Carlos Delfino
 * Email:   consultoria@carlosdelfino.eti.br
 * WhatsApp: +55 (85) 98520-5490
 */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
})
