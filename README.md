# Ketec Instalações e Manutenção — Site Institucional

Site institucional responsivo com scrollytelling interativo e simulador de economia solar para a **Ketec Instalações e Manutenção** (atendimento em toda São Paulo e Minas Gerais).

## Estrutura
- `index.html` — Estrutura HTML5 semântica, Tailwind CSS (CDN), GSAP + ScrollTrigger (CDN com SRI SHA-384).
- `assets/css/style.css` — Estilização Executive Dark & Solar (`#09090B`, `#111318`, `#F97316`, `#38BDF8`).
- `assets/js/main.js` — Preloader, raios solares em Canvas 2D, scrollytelling de 4 etapas e simulador interativo de economia solar.
- `assets/ketec-logo.png` — Logo oficial Ketec com fundo transparente.
- `vercel.json` — Configuração estática, cache de assets e headers HTTP de segurança (CSP, HSTS, X-Frame-Options, Permissions-Policy).
- `robots.txt` — Diretivas de indexação para mecanismos de busca.

## Deploy na Vercel
Conecte o repositório na Vercel (deploy automático a partir da branch `main`) ou publique via CLI:

```bash
vercel --prod
```

## Contato Oficial
- **Endereço:** Rua Santa Faustina, 190, Jardim Bom Jesus, Toledo - MG
- **WhatsApp:** +55 11 93325-1331
- **E-mail:** ketec.suporte@gmail.com
- **Atendimento:** Segunda a Sábado — Visitas somente com hora marcada
