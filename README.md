# Site Julia Montanarini

Portfolio da tatuadora Julia Montanarini (São Paulo). Estilos: freehand, ornamental, bold line e blackwork ("tribal" só no SEO, nunca visível).
Publicado em https://numadessas.com.br/julia-montanarini/ via GitHub Pages.

Design e código: [Numa](https://numadessas.com.br). Ilustrações, marca e fotos: Julia Montanarini. Ver [LICENSE](LICENSE).

HTML/CSS/JS puro, sem build. Rodar local: `python -m http.server 5173` dentro desta pasta
(as ilustrações são carregadas via fetch, então não abrem com duplo clique no arquivo).

## Pendências
- [ ] Número de WhatsApp e e-mail reais → `js/main.js` (CONFIG). E-mail vazio esconde o botão (hoje está vazio).
- [ ] Se ganhar domínio próprio → trocar `numadessas.com.br/julia-montanarini/` em `index.html` e `sitemap.xml`, e criar `robots.txt`.
- [ ] Enviar `sitemap.xml` no Google Search Console (o robots.txt que vale é o da raiz numadessas.com.br).
- [ ] Vídeo do hero → substituir `video/hero-provisorio.mp4` (mudo, loop, até ~3 MB, 1080p).
- [ ] Fotos novas de tatuagem → copiar um `<figure class="moldura">` em `index.html`. Ideal vertical 2:3.
- [ ] Fotos das meias e da série em madeira → trocar o `<div class="draw">` do produto por `<img>`.
- [ ] Endereço completo (se ela quiser) → JSON-LD `streetAddress` no `index.html`.
- [ ] Criar/vincular Perfil da Empresa no Google (maior ganho de SEO local "tatuagem Aclimação").
- [ ] Revisar textos com a Julia.

## Onde está cada coisa
- `svg/` ilustrações, moldura (viewBox recortado), cantoneira (recortada), logo
- `img/` fotos em webp + jpg, `og-image.jpg` (compartilhamento)
- Animação contorno → preenchimento: qualquer `<div class="draw" data-svg="svg/x.svg">`
