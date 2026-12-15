# BlueFox IA · Site

Site institucional da **BlueFox IA** (Fortaleza, CE): sites, agentes de IA, social media, tráfego pago e automações para negócios pequenos e grandes.

- Prévia: https://bluefoxia.pages.dev
- Página única em HTML com CSS inline (fontes Sora e Inter), sem build.

## Estrutura

```
site/          página publicada (index.html + img/)
marca/         logo horizontal, ícone de perfil e raposa recortada
```

## Publicar

Hospedado no Cloudflare Pages (projeto `bluefoxia`):

```bash
npx wrangler pages deploy site --project-name=bluefoxia --branch=main
```
