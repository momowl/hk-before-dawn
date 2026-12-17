import { build } from 'vite'
import fs from 'node:fs'
const bundle = await build({
  build: {
    write: false,
    assetsInlineLimit: 8 * 1024 * 1024,
    rollupOptions: { input: 'src/main.js', output: { inlineDynamicImports: true } },
  },
})
const js = bundle.output.find((f) => f.isEntry).code
const template = fs.readFileSync('index.html', 'utf8')
const sky = fs.readFileSync('public/sky.bin').toString('base64')
const whampoa = fs.readFileSync('public/whampoa.bin').toString('base64')
const credit = fs.readFileSync('node_modules/three/LICENSE', 'utf8')
fs.mkdirSync('dist', { recursive: true })
const html = template.replace(
  /<script type="module".*?<\/script>/,
  () =>
    '<!-- ' +
    credit +
    ' -->\n<script type="module">window.skyBase64="' +
    sky +
    '";window.whampoaBase64="' +
    whampoa +
    '";\n' +
    js.replaceAll('</script', '<\\/script') +
    '</script>',
)
fs.writeFileSync('dist/Mei-On-Street.html', html)
fs.writeFileSync('dist/Whampoa-Garden.html', html.replace('<body>', '<body data-district="whampoa">'))
