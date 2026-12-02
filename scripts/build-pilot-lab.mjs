// Produce one offline file that the operator can hand to a tester.
import { build, transform } from 'esbuild';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import tailwind from 'tailwindcss';
import daisyui from 'daisyui';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, 'public/dev/partner-lab.html');
const result = await build({
  absWorkingDir: root,
  stdin: {
    contents: `import {createRoot} from 'react-dom/client';
      import PilotLab from './components/pilot-lab';
      createRoot(document.getElementById('lab')).render(<PilotLab heroSrc={document.getElementById('field-art').href} />);`,
    resolveDir: root, loader: 'tsx',
  },
  bundle: true, jsx: 'automatic', format: 'iife', platform: 'browser',
  target: ['es2020'], minify: true, write: false, legalComments: 'inline',
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: 'pilot-lab.js', metafile: true,
});

// Keep the tester distribution independent of server modules, private data and APIs.
const localInputs = new Set([
  '<stdin>', 'components/pilot-lab.tsx', 'components/pilot-lab.module.css', 'components/lab-table.tsx',
  'components/offer-check.tsx', 'components/offer-check.module.css', 'src/operations/offer-check.ts',
  'components/trial-scorecard.tsx', 'components/trial-scorecard.module.css',
]);
for (const input of Object.keys(result.metafile.inputs)) {
  if (!localInputs.has(input)
    && !/(?:^|\/)node_modules\/(?:react|react-dom|scheduler|lucide-react|clsx)\//.test(input)) {
    throw new Error('Unexpected partner lab dependency: ' + input);
  }
}
const js = result.outputFiles.find(file => file.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script');
const ui = await postcss([tailwind({
  content: ['components/pilot-lab.tsx', 'components/lab-table.tsx', 'components/offer-check.tsx'].map(path => resolve(root, path)),
  corePlugins: { preflight: false },
  daisyui: { themes: ['light'], logs: false },
  plugins: [daisyui],
})]).process('@tailwind base;@tailwind components;@tailwind utilities;', { from: undefined });
const css = (await transform(ui.css, { loader: 'css', minify: true })).code +
  'html{color-scheme:light;background:#f8f5ec}body{margin:0}' + result.outputFiles.find(file => file.path.endsWith('.css')).text;
const artwork = await readFile(resolve(root, 'components/lab-assets/inland-field.webp'));
const notices = await Promise.all(['components/lab-assets/shadcn-LICENSE.txt', 'node_modules/daisyui/LICENSE']
  .map(path => readFile(resolve(root, path), 'utf8')));
const digest = value => "'sha256-" + createHash('sha256').update(value).digest('base64') + "'";
const csp = "default-src 'none'; script-src " + digest(js) + "; style-src " + digest(css) +
  "; img-src data:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex,nofollow"><title>Sangam | Wholesaler field guide · DEV</title>
<link id="field-art" rel="preload" as="image" type="image/webp" fetchpriority="high" href="data:image/webp;base64,${artwork.toString('base64')}"><style>${css}</style>
</head><body><div id="lab"><p role="status">Opening the sample workspace…</p></div><noscript>Enable JavaScript to compare fictional leads and buyers in this demo.</noscript><script>${js}</script><!-- Component licenses
${notices.join('\n')}
--></body></html>`;
await mkdir(dirname(output), { recursive: true });
await writeFile(output, html);
console.log('Built public/dev/partner-lab.html');
