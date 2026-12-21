// SPDX-License-Identifier: MPL-2.0
// Static figures for the supplementary page (docs/index.html), drawn from story/figures.ts.
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {readCourse} from './lesson-dsl.ts';
import {stageFigure} from './visual.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const text = (s: string, x: number, y: number, size: number, color = '#263454', weight = 500) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}">${escape(s)}</text>`;
const {lessons} = await readCourse(root);
const output = path.join(root, 'docs/images/lesson');
await mkdir(output, {recursive: true});
for (const {entry, manifest} of lessons) {
    const name = manifest.title.slice(manifest.title.indexOf('：') + 1);
    await writeFile(path.join(output, entry.unit + '.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">' +
        '<g font-family="system-ui,sans-serif">' + stageFigure(entry.unit, name, text) + '</g></svg>\n');
}
console.log(`${lessons.length} figures written to docs/images/lesson`);
