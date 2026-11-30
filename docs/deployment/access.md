# Cloudflare Access

Estado: Access no está habilitado en la cuenta y no hay aplicación configurada.
Zero Trust, Access y las previews privadas están temporalmente en standby;
no bloquean el PR ni el deployment de producción.
La credencial MCP disponible no tiene el permiso `access-acct.write`. El
catálogo solo se inyecta en `astro dev`; el build público actual lo excluye y
`/design-system/` devuelve 404. Esto no equivale a una aplicación protegida.

Antes de publicarlo, habilita Zero Trust en el plan gratuito y configura una
aplicación self-hosted para `/design-system` y todas sus variantes y subrutas,
con One-Time PIN, sesión de 24 horas y política reutilizable Allow limitada a
correos explícitamente autorizados. No se ha identificado un correo autorizado
para esa política. Configura separadamente Access para todas las previews del
Worker y verifica que proteja también sus URLs alternativas.

Antes de incluir el catálogo en el build, configura el Worker para ejecutarse
antes de entregar todos los assets protegidos y validar el JWT de Access:
firma, issuer, audience y expiración, con fallo cerrado. Comprueba variantes de
ruta, HTML directo y hosts alternativos, además de noindex/nofollow y exclusión
del sitemap. Mantén el resto del sitio público. No publiques previews hasta
verificar su protección y aislamiento.

El acceso local sigue funcionando en `http://localhost:4321/design-system/`.
Cuando Access esté operativo, los colaboradores deberán solicitar acceso al
administrador; este añadirá o retirará correos de la política en Zero Trust sin
cambios de código. La recuperación administrativa se realiza desde el dashboard
de Cloudflare con una cuenta administradora autorizada; nunca compartas códigos
ni tokens. Verifica login autorizado y denegación con otra identidad; no
consideres completada la prueba hasta introducir el código recibido.
