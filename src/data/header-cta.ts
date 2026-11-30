export interface HeaderCTA {
  label: string;
  href: string;
  trackingId: string;
}

export function communityInvitation(
  value: string | undefined,
): string | undefined {
  const invitation = value?.trim();
  return invitation &&
    /^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9_-]+\/?(?:\?[^#\s]*)?$/.test(
      invitation,
    )
    ? invitation
    : undefined;
}

const pages: Record<string, HeaderCTA> = {
  '/': {
    label: 'Participa',
    href: '/comunidad/',
    trackingId: 'header_community',
  },
  '/empresas': {
    label: 'Conversemos',
    href: '#EM6',
    trackingId: 'header_contact',
  },
  '/formacion': {
    label: 'Regístrate',
    href: '#F7',
    trackingId: 'header_registration',
  },
  '/comunidad': {
    label: 'Únete',
    href: '#C6',
    trackingId: 'header_community_closing',
  },
  '/equipo': {
    label: 'Conecta',
    href: '#E4',
    trackingId: 'header_team_closing',
  },
  '/ai-labs': { label: 'Explora', href: '#B3', trackingId: 'header_products' },
  '/investigacion': {
    label: 'Explora',
    href: '#DI2',
    trackingId: 'header_research',
  },
};

export function resolveHeaderCTA(pathname: string): HeaderCTA | undefined {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (/^\/ai-labs\/[^/]+$/.test(path))
    return {
      label: 'Explora',
      href: '/ai-labs/#B3',
      trackingId: 'header_products',
    };
  if (/^\/investigacion\/[^/]+$/.test(path))
    return {
      label: 'Explora',
      href: '/investigacion/#DI2',
      trackingId: 'header_research',
    };
  return pages[path];
}
