# Vento de Areia

Site fictício de uma agência de **travessias a pé pelos Lençóis Maranhenses** — de Barreirinhas a Santo Amaro em quatro dias, dormindo em redários nos oásis dentro do parque (Baixa Grande, Queimada dos Britos e Betânia).

Projeto de portfólio / conceito de design: a agência, o roteiro, as distâncias e as datas são ilustrativos. O contato de demonstração é o WhatsApp (98) 97001-2213.

## O site

- **Hero imersivo** com foto em tela cheia, parallax suave, partículas de areia soprando (canvas) e ficha rápida da travessia (4 dias, ±50 km, até 8 pessoas, jun–set).
- **Manifesto** com reveal palavra a palavra (blur + subida).
- **Roteiro dia a dia** interativo: passar o mouse ou tocar em cada dia troca a foto fixa ao lado, com spotlight que segue o cursor.
- **Bento** de fotos do caminho, **números** com count-up ao rolar e **lista do que levar**.
- **Temporada** em seção escura com partículas, calendário das lagoas cheias e regras do grupo.
- **Perguntas frequentes** em acordeão, CTA final sobre o pôr do sol e botão flutuante de WhatsApp.
- Botões quadrados com corte diagonal e sombra dura, header transparente que vira vidro fosco ao rolar, menu mobile em tela cheia e suporte a `prefers-reduced-motion`.

## Stack

- [React 19](https://react.dev) + [Vite](https://vite.dev)
- CSS puro (`src/styles.css`), sem framework de UI
- Fontes: Archivo, Instrument Serif e IBM Plex Mono (Google Fonts)
- Imagens em WebP em `public/assets/`

## Como rodar

```bash
npm install
npm run dev      # ambiente de desenvolvimento
npm run build    # build de produção em dist/
npm run preview  # prévia do build
```

## Estrutura

```
index.html          título, meta tags, fontes e favicon
src/main.jsx        entrada da aplicação
src/App.jsx         marcação da página + efeitos (useEffect)
src/styles.css      estilos completos (responsivo desktop/mobile)
public/assets/      fotos WebP, favicon e apple-touch-icon
```
