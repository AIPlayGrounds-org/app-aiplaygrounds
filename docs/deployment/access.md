# Cloudflare Access

Estado: Zero Trust está habilitado y existen aplicaciones Access separadas para
`/design-system` y las previews del Worker. Ambas usan One-Time PIN, sesiones
de 24 horas y la política reutilizable Allow del grupo **AI PlayGrounds
Developers**, inicialmente limitado a `edhutech@proton.me`. No hay bypass
público. Las previews automáticas están habilitadas mediante Workers Builds
con la aplicación Access específica del Worker.

El catálogo online está en <https://aiplaygrounds.org/design-system/> y en
`/design-system/` en cada preview. El build aislado de Astro incorpora solo
`dist/design-system/` al deployment del sitio. Su HTML y sus módulos, estilos
e imágenes generados quedan bajo ese prefijo. Los recursos públicos compartidos
conservan sus URLs existentes. El catálogo no aparece en el sitemap ni en la
navegación pública y se entrega con `noindex, nofollow` y `private, no-store`.

Para agregar o retirar desarrolladores, edita los correos explícitos del grupo
en Zero Trust > Access > Access Groups. No es necesario cambiar el código.
Solicita acceso a la persona administradora y nunca compartas códigos o tokens.

El Worker valida firma, issuer, audience y expiración del JWT antes de entregar
los assets protegidos y deniega si falta la configuración. Para verificar un
cambio, abre la preview con y sin sesión y comprueba también el HTML directo y
los assets. En la sesión autenticada, consulta los tres endpoints de
disponibilidad y verifica HTTP 503 sin enviar formularios.

El acceso local sigue funcionando en `http://localhost:4321/design-system/`.
La recuperación administrativa se realiza desde el dashboard
de Cloudflare con una cuenta administradora autorizada; nunca compartas códigos
ni tokens. Verifica login autorizado y denegación con otra identidad; no
consideres completada la prueba hasta introducir el código recibido.
