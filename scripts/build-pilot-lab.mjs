// Produce one offline file that the operator can hand to a tester.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = resolve(root, 'public/dev/partner-lab.html');
const result = await build({
  absWorkingDir: root,
  stdin: {
    contents: `import {createRoot} from 'react-dom/client';
      import PilotLab from './components/pilot-lab';
      createRoot(document.getElementById('lab')).render(<PilotLab />);`,
    resolveDir: root, loader: 'tsx',
  },
  bundle: true, jsx: 'automatic', format: 'iife', platform: 'browser',
  target: ['es2020'], minify: true, write: false, legalComments: 'inline',
  define: { 'process.env.NODE_ENV': '"production"' },
  outfile: 'pilot-lab.js', metafile: true,
});

// Keep the tester distribution independent of server modules, private data and APIs.
for (const input of Object.keys(result.metafile.inputs)) {
  if (!['<stdin>', 'components/pilot-lab.tsx', 'components/pilot-lab.module.css'].includes(input)
    && !/(?:^|\/)node_modules\/(?:react|react-dom|scheduler|lucide-react)\//.test(input)) {
    throw new Error('Unexpected partner lab dependency: ' + input);
  }
}
const js = result.outputFiles.find(file => file.path.endsWith('.js')).text.replace(/<\/script/gi, '<\\/script');
const css = 'html{color-scheme:dark;background:#0c1012}body{margin:0}' +
  result.outputFiles.find(file => file.path.endsWith('.css')).text;
const digest = value => "'sha256-" + createHash('sha256').update(value).digest('base64') + "'";
const csp = "default-src 'none'; script-src " + digest(js) + "; style-src " + digest(css) +
  "; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
const html = `<!doctype html><html lang="en"><head><meta charset="UTF-8">
<meta http-equiv="Content-Security-Policy" content="${csp}">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex,nofollow"><title>Sangam DEV · Partner pilot</title><style>${css}</style>
</head><body><div id="lab"></div><noscript>Enable JavaScript to open the fictional Sangam partner exercise.</noscript><script>${js}</script></body></html>`;
await mkdir(dirname(output), { recursive: true });
await writeFile(output, html);
console.log('Built public/dev/partner-lab.html');
