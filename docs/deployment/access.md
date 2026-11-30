# Cloudflare Access

Estado: Zero Trust está habilitado y existen aplicaciones Access separadas para
`/design-system` y las previews del Worker. Ambas usan One-Time PIN, sesiones
de 24 horas y la política reutilizable Allow del grupo **AI PlayGrounds
Developers**, inicialmente limitado a `edhutech@proton.me`. No hay bypass
público. La persona administradora confirmó que pudo autenticarse y recibió el
404 esperado: el catálogo todavía solo se inyecta en `astro dev` y el build
público lo excluye. Las previews automáticas están habilitadas mediante
Workers Builds con la aplicación Access específica del Worker.

El catálogo no debe habilitarse hasta adaptar sus controles, actualmente
renderizados por Astro a partir de parámetros de consulta, y aislar sus módulos
y recursos compilados de las rutas públicas. Se debe verificar también que los
recursos, las variantes de ruta y los hosts alternativos no eludan la validación
JWT antes de entregar archivos. No basta con proteger el HTML principal.

Para agregar o retirar desarrolladores, edita los correos explícitos del grupo
en Zero Trust > Access > Access Groups. No es necesario cambiar el código.
Solicita acceso a la persona administradora y nunca compartas códigos o tokens.

Antes de incluir el catálogo en el build, verifica que el Worker se ejecute
antes de entregar todos los assets protegidos y valide el JWT de Access:
firma, issuer, audience y expiración, con fallo cerrado. Comprueba variantes de
ruta, HTML directo y hosts alternativos, además de noindex/nofollow y exclusión
del sitemap. Mantén el resto del sitio público. No publiques previews hasta
verificar su protección y aislamiento.

El acceso local sigue funcionando en `http://localhost:4321/design-system/`.
La recuperación administrativa se realiza desde el dashboard
de Cloudflare con una cuenta administradora autorizada; nunca compartas códigos
ni tokens. Verifica login autorizado y denegación con otra identidad; no
consideres completada la prueba hasta introducir el código recibido.
