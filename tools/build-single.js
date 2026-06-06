/*
 * Build: empacota o jogo inteiro num ÚNICO arquivo HTML autossuficiente
 * (CSS e JS embutidos), ideal para subir no Lovable ou em qualquer lugar.
 *
 * Uso: node tools/build-single.js  ->  gera lumi-game.html na raiz.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const css = read('css/style.css');
const js = ['js/config.js', 'js/storage.js', 'js/audio.js', 'js/levels.js', 'js/game.js']
  .map(read)
  .join('\n\n');

// Ícone (SVG) embutido como data URI, para não depender de arquivo externo.
const iconSvg = read('assets/icon.svg');
const iconData = 'data:image/svg+xml;utf8,' + encodeURIComponent(iconSvg);

const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>Aventura da Lumi</title>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
<meta name="theme-color" content="#5b5bd6" />
<meta name="description" content="Aventura da Lumi — jogo de correr e pular para crianças." />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="Aventura da Lumi" />
<link rel="icon" href="${iconData}" type="image/svg+xml" />
<link rel="apple-touch-icon" href="${iconData}" />
<style>
${css}
</style>
</head>
<body>
<canvas id="game"></canvas>
<div id="rotate-hint">
  <div class="rotate-emoji">📱➡️🔄</div>
  <p>Vire o celular deitado para uma aventura ainda melhor!</p>
</div>
<script>
${js}
</script>
</body>
</html>
`;

const out = path.join(root, 'lumi-game.html');
fs.writeFileSync(out, html);
const kb = (Buffer.byteLength(html) / 1024).toFixed(1);
console.log('Gerado: lumi-game.html (' + kb + ' KB, arquivo único e offline)');
