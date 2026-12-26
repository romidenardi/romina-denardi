// Datos que se repiten en el sitio. Se cambian solo acá.
export const mail = 'hola@rominadenardi.com.ar';
export const linkedin = 'https://www.linkedin.com/in/rominadenardi/';
export const github = 'https://github.com/romidenardi';
export const cvEs = '/cv/romina-denardi-cv-es.pdf';
export const cvEn = '/cv/romina-denardi-cv-en.pdf';

export const experiencia = [
  { anios: '2021 - hoy', lugar: 'Centro Comercial e Industrial de Rafaela y la Región', detalle: 'Responsable de Comunicación Institucional. Estrategia de contenidos, prensa y coordinación de equipos creativos.' },
  { anios: '2017 - 2021', lugar: 'Voces Comunicación', detalle: 'Cofundadora. Estrategias a medida y capacitación para emprendedores, profesionales y pymes.' },
  { anios: '2003 -2009 / 2011 - 2018', lugar: 'BZA Group', detalle: 'De pasante a jefa de Comunicaciones, y luego analista. Campañas digitales, prensa, aperturas de sucursales y comercio electrónico.' },
  { anios: '2009 - 2011', lugar: 'Cooperativa Guillermo Lehmann', detalle: 'Encargada de Comunicaciones. Eventos, pautas y prensa.' },
  { anios: '2008 - 2019', lugar: 'Docencia en UCES', detalle: 'Publicidad, Periodismo de Investigación, Producción Periodística y Comunicación Periodística, en distintos períodos.' },
];

export const fechaLarga = (fecha, idioma = 'es') =>
  new Intl.DateTimeFormat(idioma === 'en' ? 'en-US' : 'es-AR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(fecha);
