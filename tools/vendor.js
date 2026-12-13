// Rebuilds the third-party browser files in static/js/vendor/ from the pinned versions in package.json.
// Only needed when upgrading a library; the results are committed so the live site loads nothing from other hosts.
const esbuild = require('esbuild'), fs = require('fs'), path = require('path');
const out = path.join(__dirname, '..', 'static', 'js', 'vendor'); fs.mkdirSync(out, { recursive: true });
const entry = path.join(out, '_entry.js');
fs.writeFileSync(entry, `
export { TransactionBuilder, OutputBuilder, SAFE_MIN_BOX_VALUE, RECOMMENDED_MIN_FEE_VALUE, ErgoAddress } from '@fleet-sdk/core';
export { SColl, SByte, decode } from '@fleet-sdk/serializer';
`);
esbuild.buildSync({ entryPoints: [entry], bundle: true, minify: true, format: 'iife', globalName: 'Fleet', target: 'es2020', outfile: path.join(out, 'fleet.js'), legalComments: 'none' });
fs.unlinkSync(entry);
const nm = path.join(__dirname, '..', 'node_modules');
fs.copyFileSync(path.join(nm, 'marked', 'marked.min.js'), path.join(out, 'marked.js'));
fs.copyFileSync(path.join(nm, 'dompurify', 'dist', 'purify.min.js'), path.join(out, 'purify.js'));
for (const f of fs.readdirSync(out)) console.log(f, fs.statSync(path.join(out, f)).size);
