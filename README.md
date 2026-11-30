![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=CryptoLab%20—%20Laborat%C3%B3rio%20de%20Criptografia&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=RapportTecnologia.AgenticSpace.cryptolab_readme)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC_BY--SA_4.0-blue.svg)](https://creativecommons.org/licenses/by-sa/4.0/)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/carlosdelfino/cryptolab)](https://github.com/carlosdelfino/cryptolab/issues)

# CryptoLab — Laboratório de Criptografia

Página interativa (React + Vite, SPA estática) que demonstra **como cada
algoritmo de cifragem e hash funciona por dentro** — implementações em
JavaScript puro, com trace de rodadas, diagrama de blocos por estágio e
história de cada método (criador, empresas, pesquisas de base, motivação e
onde é usado hoje).

Inspirada em ferramentas de referência como [DCode](https://www.dcode.fr/) e
*md5hashgenerator* (Dan's Tools), com o layout do site
[carlosdelfino.eti.br](https://carlosdelfino.eti.br) (tema Airspace).

> **🧪 Experimente agora → [carlosdelfino.eti.br/cryptolab](https://carlosdelfino.eti.br/cryptolab/)** — todas as ferramentas rodam 100% no navegador, sem instalação nem envio de dados.

## Conteúdo

| Aba | Algoritmos |
| --- | --- |
| César | Cifra de César + força bruta |
| Vigenère | Substituição polialfabética com chave |
| Outras Clássicas | Atbash, ROT13, Transposição (Rail Fence), Playfair |
| Enigma | Máquina de rotores: plugboard, rotores I–V, refletores UKW-B/C, trace do odômetro |
| DES | Bloco 64 bits, 16 rodadas Feistel visíveis, modo ECB |
| AES | AES-128, trace por etapa (SubBytes/ShiftRows/MixColumns/AddRoundKey) |
| RC4 & ChaCha20 | Cifras de fluxo: keystream visível, estado 4×4 do ChaCha20 |
| Hashes | MD5, SHA-1, SHA-256, SHA3-256, Keccak-256, RIPEMD-160 + efeito avalanche |
| Argon2 | KDF memory-hard (RFC 9106): variantes d/i/id, memória e lanes configuráveis |
| RSA & DH | RSA com primos Miller–Rabin; acordo Diffie–Hellman |
| ElGamal | Cifragem probabilística (c1, c2) sobre logaritmo discreto |
| Ed25519 | Assinatura EdDSA (RFC 8032): keygen, assinar, verificar |
| Blockchain | secp256k1, ECDSA assinar/verificar, endereços Bitcoin (Base58Check) e Ethereum (EIP-55) |
| Conhecimento Zero | Protocolo de Schnorr: compromisso→desafio→resposta, modo Fiat–Shamir |
| Linha do Tempo | Marcos de ~1900 a.C. até a criptografia pós-quântica (2024) |

## Stack

- **React 18 + Vite 5** — SPA estática, sem backend
- **Sem dependências criptográficas** — todos os algoritmos são
  implementados localmente para fins didáticos
- **Google Analytics** `UA-21710445-1` e **AdSense** `ca-pub-1710447158146560`
  (mesmos identificadores do site principal)
- Layout reproduz o tema *Airspace*: navbar branca, slider com gradiente
  `#8b86a3 → #322e40` e partículas, fontes Roboto/Open Sans/Volkhov,
  footer `#1d192c`

## Desenvolvimento

```bash
nvm use            # Node 22 (.nvmrc)
npm install
npm run dev        # dev server
npm test           # vetores criptográficos conhecidos (30 testes)
npm run build      # build de produção em dist/
npm run preview    # serve dist/ localmente
```

## Deploy (GitHub Pages)

O workflow `.github/workflows/deploy.yml` compila a app a cada push em
`main` e publica `dist/` no branch **`gh-pages`** (via
`peaceiris/actions-gh-pages`).

Como o domínio `carlosdelfino.eti.br` está configurado no site de usuário
(`carlosdelfino.github.com`), as project pages deste usuário herdam o
domínio — a página fica acessível em
`https://carlosdelfino.eti.br/<nome-do-repo>/` após ativar **Settings →
Pages → Source: gh-pages** neste repositório.

> A URL efetiva depende do nome do repositório: para servir em
> `/criptografia`, o repo precisa se chamar `criptografia` (hoje é
> `cryptolab` → `…/cryptolab/`). O `vite.config.js` usa `base: './'`
> (assets relativos), então funciona em qualquer subpath.

## Estrutura

```
src/
  crypto/        implementações puras (classical, des, aes, hashes, asymmetric, ecc, encoding)
  data/          conteúdo histórico (history.js)
  components/    Header, Hero, Footer, FlowDiagram, ToolPanel, HistoryCard, AdBanner
  tabs/          uma aba por família de algoritmos
scripts/test-crypto.mjs   vetores de teste (DES, AES, MD5, SHA-1/2/3, Keccak,
                          RIPEMD-160, RSA, DH, ElGamal, secp256k1, endereços)
```

## Aviso

Implementações **educacionais** — para produção use bibliotecas auditadas
(WebCrypto, libsodium, OpenSSL).

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
