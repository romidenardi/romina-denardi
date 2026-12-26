# Web personal de Romina Denardi

Sitio hecho con [Astro](https://astro.build) y panel de carga [Sveltia CMS](https://sveltiacms.app). Se publica en Vercel.

## 1. Probarlo en la computadora

Hace falta Node 22 o más nuevo.

```
npm install
npm run migrar
npm run dev
```

- `npm run migrar` trae los artículos y las imágenes del WordPress actual. Se corre una sola vez y **antes** de pasar el dominio. Si un artículo ya existe, no lo toca.
- El sitio queda en http://localhost:4321
- Antes de publicar, `npm run build` tiene que terminar sin errores.

## 2. Subirlo a GitHub

Crear un repositorio vacío llamado `web-personal` y, desde esta carpeta:

```
git init
git add .
git commit -m "Primera versión"
git branch -M main
git remote add origin https://github.com/romidenardi/web-personal.git
git push -u origin main
```

Si el repositorio se llama distinto, cambiar `repo` en `public/admin/config.yml`.

## 3. Publicarlo en Vercel

Add New > Project, elegir `web-personal` y publicar. Vercel reconoce Astro solo. Con cada cambio en `main`, el sitio se actualiza.

## 4. Entrar al panel

1. En GitHub: Settings > Developer settings > Personal access tokens > Fine-grained tokens > Generate new token.
2. Repository access: **Only select repositories**, y elegir solo `web-personal`.
3. Permissions > Contents: **Read and write**. Poner un vencimiento.
4. Entrar a `/admin/` en el sitio, elegir la opción de ingresar con token y pegarlo.

El token funciona como una contraseña: no se comparte ni se guarda en el proyecto. En una computadora ajena, cerrar la sesión al terminar.

Al guardar, el cambio aparece en el sitio en uno o dos minutos. Un artículo marcado como borrador no se ve en el sitio, pero sí en GitHub si el repositorio es público.

## 5. Pasar el dominio

Hacerlo recién cuando todo esté revisado en la dirección de Vercel.

1. En Vercel: Settings > Domains, agregar `rominadenardi.com.ar` y `www.rominadenardi.com.ar`.
2. En el DNS del dominio, cambiar **solo** los registros que indique Vercel (el A del dominio y el CNAME de www).
3. **No cambiar los nameservers ni los registros MX**: de ellos depende el correo.
4. No dar de baja el hosting: ahí vive la casilla de mail.

## Dónde se cambia cada cosa

| Qué | Dónde |
| --- | --- |
| Artículos y proyectos | Panel, en `/admin/` |
| Mail, redes, experiencia | `src/datos.js` |
| Texto de la portada | `src/components/Portada.astro` |
| Colores | Primeras líneas de `src/styles/global.css` |
| CV | Reemplazar los PDF de `public/cv/`, con el mismo nombre |
| Foto | Reemplazar `public/img/romina.jpg` |
