import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const src = new URL('./src/', import.meta.url);
const root = new URL('./', import.meta.url);
const read = name => readFile(new URL(name, src), 'utf8');
const readJSON = async name => JSON.parse(await read(name));
const jsonForScript = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const figures = {};
for (const name of ['vle', 'capstone']) {
  const svg = (await read(name + '.svg')).trim();
  figures[name] = {...await readJSON(name + '.json'), svg: svg.slice(svg.indexOf('<svg'))};
}
const doc = await readFile(new URL('ECH3023_Study_Guide.docx', root));
const parts = {
  ATLAS_CSS: await read('style.css'),
  HERO_ART: await read('vessel.svg'),
  ATLAS_DATA: jsonForScript(await readJSON('chapters.json')),
  SOURCE_DATA: jsonForScript(await readJSON('sources.json')),
  FIGURES_DATA: jsonForScript(figures),
  ATLAS_LABS: (await read('labs.js'))+'\n'+(await read('safety.js')),
  ATLAS_APP: await read('app.js'),
  DOC_DATA: JSON.stringify(doc.toString('base64')),
};
let html = await read('shell.html');
for (const [key,value] of Object.entries(parts)) {
  const token = '/*' + key + '*/';
  if (!html.includes(token)) throw new Error('Missing template marker ' + key);
  html = html.replace(token, () => value);
}
for (const file of ['index.html', 'ECH3023_Balance_Atlas.html']) {
  const target = new URL(file, root);
  await writeFile(target, html);
  console.log('Built ' + fileURLToPath(target));
}
