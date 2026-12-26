// Trae los artículos y sus imágenes desde el WordPress actual.
// Uso: npm run migrar   (correrlo ANTES de pasar el dominio al sitio nuevo)
import { mkdir, writeFile, access } from 'node:fs/promises';

const ORIGEN = process.env.ORIGEN ?? 'https://rominadenardi.com.ar';
const TEXTOS = 'src/content/articulos';
const IMAGENES = 'public/img/articulos';

const RESUMENES = {
  'five-tips-to-develop-your-community-management': 'El rol del community manager en las redes sociales de una marca.',
  'five-tips-to-develop-your-social-media-plan': 'Por qué la gestión de redes es clave para una marca.',
  'el-ccirr-llevo-a-cabo-una-jornada-sobre-energias-renovables': 'Desafíos y oportunidades de las energías renovables en Argentina.',
  'rafaela-fue-sede-del-17-encuentro-del-programa-regional-de-mujeres-lideres': 'Crónica del encuentro regional realizado en la ciudad.',
  'en-rafaela-las-fiestas-no-tuvieron-el-impacto-esperado-en-las-ventas': 'Resultados de un relevamiento sobre las ventas de fin de año.',
  '25-de-noviembre-dia-internacional-para-eliminar-la-violencia-contra-la-mujer': 'El sentido de la fecha que promueve la ONU.',
  'tuvo-lugar-el-panel-regional-de-empresarios-historias-para-inspirar-tu-futuro': 'Una actividad de la Red de Emprendedores 2023.',
  'how-digital-revolution-has-changed-the-way-we-advertise': 'Un recorrido por la publicidad, de los muros pintados a lo digital.',
  'como-construir-empresas-mas-sustentables-la-consigna-de-la-semana-del-ambiente-y-la-energia': 'Una semana de actividades sobre ambiente y energía en Rafaela.',
};

const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»' };
const decodificar = (t) => t
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&([a-z]+);/gi, (todo, n) => ENTIDADES[n] ?? todo);
const sinEtiquetas = (t) => decodificar(t.replace(/<[^>]+>/g, '')).trim();
const atributo = (etiqueta, nombre) => decodificar(etiqueta.match(new RegExp(`\\s${nombre}="([^"]*)"`, 'i'))?.[1] ?? '');

// Pone la marca pegada al texto y deja los espacios afuera, como pide Markdown
const envolver = (marca) => (_, _t, texto) => {
  if (!texto.trim()) return texto;
  const [, antes, medio, despues] = texto.match(/^(\s*)([\s\S]*?)(\s*)$/);
  return antes + marca + medio + marca + despues;
};

async function descargar(url, nombre) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`No se pudo bajar ${url} (${respuesta.status})`);
  await writeFile(`${IMAGENES}/${nombre}`, Buffer.from(await respuesta.arrayBuffer()));
  return `/img/articulos/${nombre}`;
}
const extension = (url) => new URL(url).pathname.split('.').pop().toLowerCase();

async function aMarkdown(html, slug) {
  let n = 0;
  for (const etiqueta of html.match(/<img\b[^>]*>/gi) ?? []) {
    const src = atributo(etiqueta, 'src');
    let ruta = src;
    if (src.startsWith('http')) ruta = await descargar(src, `${slug}-${++n}.${extension(src)}`);
    html = html.replace(etiqueta, `\n\n![${atributo(etiqueta, 'alt')}](${ruta})\n\n`);
  }
  const md = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<br\s*\/?>/gi, '  \n')
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, envolver('**'))
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, envolver('*'))
    .replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (_, a, t) => (t.trim() ? `[${t.trim()}](${atributo(' ' + a, 'href')})` : ''))
    .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (_, nivel, t) => `\n\n${'#'.repeat(Math.max(2, Number(nivel)))} ${t.trim()}\n\n`)
    .replace(/<ol\b[^>]*>([\s\S]*?)<\/ol>/gi, (_, t) => { let i = 0; return '\n\n' + t.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_x, x) => `${++i}. ${x.trim()}\n`) + '\n'; })
    .replace(/<ul\b[^>]*>([\s\S]*?)<\/ul>/gi, (_, t) => '\n\n' + t.replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_x, x) => `- ${x.trim()}\n`) + '\n')
    .replace(/<blockquote\b[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, t) => '\n\n' + t.replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').trim().split('\n').map((l) => `> ${l.trim()}`).join('\n') + '\n\n')
    .replace(/<\/(p|div|figure|figcaption)>/gi, '\n\n')
    .replace(/<[^>]+>/g, '');
  return decodificar(md).replace(/[ \t]+$/gm, (e) => (e === '  ' ? e : '')).replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

const idiomaDe = (texto) => {
  const contar = (re) => (texto.match(re) ?? []).length;
  return contar(/\b(the|and|to|of)\b/gi) > contar(/\b(de|la|el|que)\b/gi) ? 'en' : 'es';
};

await mkdir(TEXTOS, { recursive: true });
await mkdir(IMAGENES, { recursive: true });
const respuesta = await fetch(`${ORIGEN}/wp-json/wp/v2/posts?per_page=100&_embed=wp:featuredmedia`);
if (!respuesta.ok) throw new Error(`El WordPress respondió ${respuesta.status}`);

for (const post of await respuesta.json()) {
  const archivo = `${TEXTOS}/${post.slug}.md`;
  if (await access(archivo).then(() => true, () => false)) { console.log(`Ya existe, no se toca: ${post.slug}`); continue; }
  const foto = post._embedded?.['wp:featuredmedia']?.[0];
  const datos = {
    titulo: sinEtiquetas(post.title.rendered),
    fecha: post.date.slice(0, 10),
    idioma: idiomaDe(sinEtiquetas(post.content.rendered)),
    resumen: RESUMENES[post.slug] ?? sinEtiquetas(post.excerpt.rendered),
  };
  if (foto?.source_url) {
    datos.imagen = await descargar(foto.source_url, `${post.slug}.${extension(foto.source_url)}`);
    datos.imagenAlt = foto.alt_text ?? '';
  }
  const texto = await aMarkdown(post.content.rendered, post.slug);
  const cabecera = Object.entries(datos).map(([k, v]) => `${k}: ${k === 'fecha' ? v : JSON.stringify(v)}`).join('\n');
  await writeFile(archivo, `---\n${cabecera}\nborrador: false\n---\n\n${texto}`);
  console.log(`Listo: ${datos.titulo}`);
}
