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

Hospedado no Cloudflare Pages (projeto `bluefoxia`), ligado a este repositório:

- Cada envio (push) para `main` publica o site automaticamente.
- Pasta publicada: `site/` (sem comando de build).
- Outros ramos geram endereços de prévia, sem mexer no site principal.
