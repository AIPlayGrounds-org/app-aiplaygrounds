import type { WebsiteForm } from '../src/data/website-forms.ts';

const entities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};
const escape = (value: string) =>
  value.replace(/[&<>"']/g, (char) => entities[char]);

export function confirmation(form: WebsiteForm, name: string, line: string) {
  const { subject, paragraphs } = {
    empresas: {
      subject: 'Hemos recibido tu solicitud',
      paragraphs: [
        'Gracias por escribirnos. El equipo de AI PlayGrounds revisará tu consulta.',
      ],
    },
    academy: {
      subject: 'Ya estás en nuestra lista de espera',
      paragraphs: [
        `Te registraste para recibir información sobre futuras convocatorias de ${line}.`,
        'Si quieres dejar de recibir estos avisos, responde a este correo o usa el enlace de baja en las próximas comunicaciones.',
      ],
    },
    events: {
      subject: 'Gracias por suscribirte a nuestros eventos',
      paragraphs: [
        'Ya estás en la lista para recibir avisos sobre nuestros próximos eventos y encuentros.',
        'Puedes cancelar tu suscripción respondiendo a este correo o usando el enlace de baja en las próximas comunicaciones.',
      ],
    },
  }[form];
  const greeting = `Hola, ${name}:`;
  const text = [greeting, ...paragraphs, 'Equipo de AI PlayGrounds'].join(
    '\n\n',
  );
  // Mail clients strip site styles: inline the brand palette and use a raster copy of the public logo.
  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escape(subject)}</title></head>
<body style="margin:0;background:#f5f3ec;color:#000;font:16px/1.6 Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;border-top:4px solid #8e8eff">
<tr><td style="padding:24px;overflow-wrap:anywhere">
<img src="https://aiplaygrounds.org/logo-ai-playgrounds-email.png" width="164" height="41" alt="AI PlayGrounds" style="display:block;max-width:100%;height:auto">
<h1 style="font-size:24px;line-height:1.3;margin:24px 0 16px">${escape(subject)}</h1>
${[greeting, ...paragraphs, 'Equipo de AI PlayGrounds'].map((paragraph) => `<p style="margin:0 0 16px">${escape(paragraph)}</p>`).join('\n')}
</td></tr></table>
</td></tr></table>
</body></html>`;
  return { subject, html, text };
}
