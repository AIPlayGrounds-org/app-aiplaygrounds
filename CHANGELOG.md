# Historial de cambios

Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/)
y versiones [SemVer](https://semver.org/lang/es/).

## [Sin publicar]

## [1.0.0] - 2026-12-02

### Añadido

- Primera versión estable del website institucional con contenido versionado,
  diseño responsive y secciones de AI Labs e Investigación, AI Academy,
  comunidad y eventos.
- Design System y Motion System reutilizables, con catálogo interno protegido.
- Formularios institucionales con Turnstile y conexión a Google Sheets y Resend;
  consentimiento y adaptadores de analítica sujetos a su configuración.
- Sitemap, metadatos y controles de indexación para el contenido público.
- Despliegue automatizado mediante GitHub Actions y Cloudflare Workers Builds,
  previews aisladas y protegidas con Access, monitorización y procedimientos
  de recuperación y respaldo del repositorio.
- Validaciones automatizadas de contenido, accesibilidad técnica, sistemas de
  diseño y movimiento, build y salida, además de las mejoras de calidad de la
  etapa 11.

### Limitaciones conocidas

- Quedan pendientes la comprobación de Safari en dispositivo físico y una
  cobertura completa con lectores de pantalla. No se acredita conformidad
  WCAG 2.2 AA completa.
- Los Core Web Vitals de campo se revisarán con las herramientas existentes
  cuando haya tráfico representativo.
- La identificación completa y domicilio del responsable deben incorporarse a
  la política de privacidad; el administrador autorizó la activación técnica de
  los formularios con ese pendiente. La validación real de extremo a extremo en
  el dominio de producción sigue pendiente según la documentación operativa.
