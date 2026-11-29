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
  '/formacion': { label: 'Explora', href: '#F4', trackingId: 'header_formats' },
  '/ai-labs': { label: 'Explora', href: '#B3', trackingId: 'header_products' },
  '/investigacion': {
    label: 'Explora',
    href: '#DI2',
    trackingId: 'header_research',
  },
};

export function resolveHeaderCTA(
  pathname: string,
  invitation?: string,
): HeaderCTA | undefined {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/comunidad') {
    const href = communityInvitation(invitation);
    return href
      ? { label: 'Únete', href, trackingId: 'header_whatsapp' }
      : undefined;
  }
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
