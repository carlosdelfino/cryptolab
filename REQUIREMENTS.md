![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=Requisitos%20—%20CryptoLab&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=RapportTecnologia.AgenticSpace.cryptolab_requirements)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC_BY--SA_4.0-blue.svg)](https://creativecommons.org/licenses/by-sa/4.0/)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/carlosdelfino/cryptolab)](https://github.com/carlosdelfino/cryptolab/issues)

# Requisitos — CryptoLab (Laboratório de Criptografia)

Fonte de verdade dos requisitos do produto. Cada item deve ser testável
pelo script `scripts/test-crypto.mjs` e/ou por verificação visual da página.

## Escopo e finalidade

- **R1.** Aplicação web estática (SPA) que funcione como laboratório
  didático de criptografia, publicada via GitHub Pages no branch
  `gh-pages` e servida sob o domínio `carlosdelfino.eti.br/<repo>/`.
- **R2.** Nenhum dado digitado sai do navegador; toda computação é local.
- **R3.** Sem bibliotecas criptográficas externas: as implementações em
  `src/crypto/` são didáticas e expõem os passos internos.

## Interface e conteúdo

- **R4.** Layout reproduz o tema Airspace do site
  `carlosdelfino.github.com`: header branco com marca e menu, hero com
  gradiente `#8b86a3 → #322e40` e partículas, fontes Roboto/Open
  Sans/Volkhov, footer escuro `#1d192c` com os links do site.
- **R5.** Navegação por abas; cada aba contém:
  (a) ferramenta interativa no estilo DCode/Dan's Tools (input, parâmetros,
      resultado com botão copiar);
  (b) diagrama de blocos dos estágios do processo criptográfico;
  (c) card de história com criador, ano, empresas/instituições, por que foi
      desenvolvido, em que pesquisa se baseia, onde é mais usado, se já foi
      quebrado e o que é preciso para quebrá-lo (perspectiva de criptoanálise);
  (d) badge de status de segurança (quebrado/legado/padrão atual).
- **R6.** Abas e algoritmos exigidos:
  - Cifras clássicas: **César** (com força bruta), **Vigenère**, Atbash,
    ROT13, Transposição/Rail Fence, Playfair;
  - **Enigma** — simulador da Wehrmacht Enigma I: rotores I–V, UKW-B/C,
    ring settings, plugboard e trace do odômetro (double-stepping);
  - **DES** (bloco + ECB, trace das 16 rodadas) e **AES-128** (trace por etapa);
  - Cifras de fluxo: **RC4** (KSA/PRGA, keystream visível) e **ChaCha20**
    (estado 4×4, quarter-rounds, RFC 8439 IETF);
  - Hashes: **MD5**, **SHA-1**, **SHA-256**, **SHA3-256**, **Keccak-256**,
    **RIPEMD-160** — um input gera todos os digests + demo de avalanche;
  - KDF: **Argon2** (RFC 9106: Blake2b, matriz memory-hard, variantes
    d/i/id — memória reduzida para uso interativo);
  - Assimétricas: **RSA**, **Diffie–Hellman**, **ElGamal**;
  - **Ed25519** (RFC 8032): keygen por seed, assinatura EdDSA
    determinística e verificação sobre coordenadas estendidas;
  - Blockchain: **secp256k1**, **ECDSA**, endereços **Bitcoin**
    (SHA-256→RIPEMD-160→Base58Check) e **Ethereum** (Keccak-256→EIP-55);
  - **ZK-Proofs**: protocolo de identificação de **Schnorr**
    (compromisso→desafio→resposta) com modo interativo e Fiat–Shamir;
  - Linha do tempo da criptografia.
- **R7.** Google Analytics `UA-21710445-1` e AdSense
  `ca-pub-1710447158146560` (mesmos IDs do site principal).

## Build e deploy

- **R8.** Node gerenciado por nvm; `.nvmrc` fixa a versão 22 (`>=20.19`).
- **R9.** `vite.config.js` com `base: './'` — funciona em qualquer subpath.
- **R10.** GitHub Actions: `npm ci → npm test → npm run build → deploy`
  em `gh-pages` via `peaceiris/actions-gh-pages@v4`, gatilho em `main`.

## Qualidade

- **R11.** `npm test` executa vetores conhecidos (DES, AES, MD5, SHA-1,
  SHA-256, SHA-3, Keccak, RIPEMD-160, RSA 61/53, DH, ElGamal, endereço
  Bitcoin de d=1, endereço Ethereum de d=1, ECDSA, Enigma AAAAA→BDZGO,
  RC4 Wikipedia, ChaCha20 RFC 8439 §2.3.2/§2.4.2, SHA-512 e Blake2b
  cross-check com Node crypto, Ed25519 RFC 8032 vetor 1, Argon2d/id
  cross-check com argon2-cffi, Schnorr) — deve passar no CI antes do deploy.
- **R12.** Arquivos-fonte levam header de autoria
  (Author/Email/WhatsApp) e JSDoc conforme `documentation-code.md`.
- **R13.** Código organizado por domínio (`crypto/`, `components/`,
  `tabs/`, `data/`); sem arquivos acima de ~4000 linhas.

## Critérios de aceitação

- [x] 47 testes de vetores criptográficos passando (`npm test`).
- [x] `npm run build` gera `dist/` sem erros.
- [x] Render visual verificado (Playwright) nas abas principais.
- [ ] Deploy em `gh-pages` verificado em produção (depende de push + Pages ativado).

## Changelog

| Data | Versão | Descrição |
|---|---|---|
| 2026-11-30 | 0.1.0 | Versão inicial: 11 abas, ~20 algoritmos, CI para gh-pages |
| 2026-11-30 | 0.2.0 | +Enigma, RC4, ChaCha20, Ed25519, Argon2, ZK-Schnorr (16 abas) |

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
