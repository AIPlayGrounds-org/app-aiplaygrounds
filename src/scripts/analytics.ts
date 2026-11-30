const pages = {
  '/': 'home',
  '/empresas/': 'business',
  '/formacion/': 'academy',
  '/ai-labs/': 'labs',
  '/investigacion/': 'research',
  '/equipo/': 'team',
  '/comunidad/': 'community',
  '/privacidad/': 'privacy',
} as const;

type Page = (typeof pages)[keyof typeof pages];
type Inquiry = 'institutional' | 'commercial';
type AcademyLine = 'software-with-ai' | 'ai-engineering';
type Directory = 'labs' | 'research' | 'community';
type Filter = 'facet' | 'sort' | 'year' | 'modality' | 'clear';
type External =
  | 'whatsapp_community'
  | 'luma'
  | 'professional_profile'
  | 'product_resource'
  | 'research_resource';
type DestinationType = 'section' | 'page' | 'external';
type CTA = {
  page: Page;
  section: string;
  cta_id: string;
  destination: string;
  destination_type: DestinationType;
  inquiry_type?: Inquiry;
};

export type FormContext = {
  page: 'business' | 'academy' | 'community';
  form_id: 'empresas' | 'academy' | 'events';
  cta_origin: string;
  inquiry_type?: Inquiry;
  academy_line?: AcademyLine;
};

type SiteEvents = {
  page_view: { page: Page };
  cta_click: CTA;
  form_start: FormContext;
  form_error: FormContext & {
    reason: 'validation' | 'verification' | 'submission';
  };
  generate_lead: FormContext;
  whatsapp_click: {
    page: Page;
    section: string;
    destination: 'whatsapp_community';
  };
  event_click: {
    page: 'community';
    section: string;
    event_id: string;
    destination: 'luma';
  };
  product_view: { page: 'labs'; product_id: string };
  research_view: { page: 'research'; research_id: string };
  filter_use: { page: Directory; filter_type: Filter };
  search_use: { page: Directory };
  outbound_click: { page: Page; section: string; destination: External };
};

const ctaIds = new Set([
  'header_community',
  'header_contact',
  'header_registration',
  'header_community_closing',
  'header_team_closing',
  'header_products',
  'header_research',
  'hero_contact',
  'hero_opportunities',
  'view_trajectory',
  'propose_alliance',
  'propose_need',
  'explore_labs',
  'ask_training',
  'explore_research',
  'home_community',
  'home_labs',
  'home_history',
  'home_team',
  'initiative_labs',
  'initiative_academy',
  'initiative_business',
  'academy_lines',
  'academy_history',
  'closing_primary',
  'closing_secondary',
  'product_access',
  'line_software_with_ai',
  'line_ai_engineering',
]);
const sectionId = /^(?:header|footer|main|E3|(?:EM|DI|I|B|C|E|F)[1-9][0-9]?)$/;
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const externalDestinations = new Set<External>([
  'whatsapp_community',
  'luma',
  'professional_profile',
  'product_resource',
  'research_resource',
]);

export type PageContext = { path: string; page: Page; detail?: string };
export function pageContext(pathname: string): PageContext | undefined {
  const path = pathname === '/' ? '/' : `${pathname.replace(/\/$/, '')}/`;
  if (Object.hasOwn(pages, path))
    return { path, page: pages[path as keyof typeof pages] };
  const match = /^\/(ai-labs|investigacion)\/([^/]{1,96})\/$/.exec(path);
  if (match && slug.test(match[2]))
    return {
      path,
      page: match[1] === 'ai-labs' ? 'labs' : 'research',
      detail: match[2],
    };
}

type Payload = Record<string, string>;
type Listener = (event: { name: keyof SiteEvents; params: Payload }) => void;
const listeners = new Set<Listener>();

export function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function inquiry(value?: string): Inquiry | undefined {
  return value === 'institutional' || value === 'commercial'
    ? value
    : undefined;
}

export function academyLine(value?: string): AcademyLine | undefined {
  return value === 'software-with-ai' || value === 'ai-engineering'
    ? value
    : undefined;
}

// Build a new payload from known keys; never spread caller objects into a provider.
function sanitize<K extends keyof SiteEvents>(
  name: K,
  input: SiteEvents[K],
): Payload | undefined {
  const fields = input as Partial<CTA & FormContext> & {
    reason?: string;
    product_id?: string;
    research_id?: string;
    event_id?: string;
    filter_type?: Filter;
  };
  const { page } = input;
  if (!Object.values(pages).includes(page)) return;
  const base: Payload = { page };
  const section = fields.section;
  const destination = fields.destination;
  switch (name) {
    case 'page_view':
      return base;
    case 'search_use':
      return ['labs', 'research', 'community'].includes(page)
        ? base
        : undefined;
    case 'filter_use':
      if (
        ['labs', 'research', 'community'].includes(page) &&
        fields.filter_type &&
        ['facet', 'sort', 'year', 'modality', 'clear'].includes(
          fields.filter_type,
        )
      )
        return { ...base, filter_type: fields.filter_type };
      return;
    case 'form_start':
    case 'form_error':
    case 'generate_lead': {
      const form = fields.form_id;
      if (
        !form ||
        { empresas: 'business', academy: 'academy', events: 'community' }[
          form
        ] !== page
      )
        return;
      const result: Payload = {
        ...base,
        form_id: form,
        cta_origin:
          form === 'empresas' &&
          fields.cta_origin &&
          ctaIds.has(fields.cta_origin)
            ? fields.cta_origin
            : 'direct',
      };
      const type = form === 'empresas' && inquiry(fields.inquiry_type);
      const line = form === 'academy' && academyLine(fields.academy_line);
      if (type) result.inquiry_type = type;
      if (line) result.academy_line = line;
      if (name === 'form_error') {
        const reason = fields.reason;
        if (
          !reason ||
          !['validation', 'verification', 'submission'].includes(reason)
        )
          return;
        result.reason = reason;
      }
      return result;
    }
    case 'product_view':
    case 'research_view': {
      const field = name === 'product_view' ? 'product_id' : 'research_id';
      const id = fields[field];
      if (
        page === (name === 'product_view' ? 'labs' : 'research') &&
        id &&
        id.length <= 96 &&
        slug.test(id)
      )
        return { ...base, [field]: id };
      return;
    }
    case 'cta_click': {
      const { cta_id: cta, destination_type: type } = fields;
      if (!section || !sectionId.test(section) || !destination || !type || !cta)
        return;
      const [path, hash, ...extra] = destination.split('#');
      const internal =
        Object.hasOwn(pages, path) &&
        !extra.length &&
        (!hash || sectionId.test(hash));
      if (
        type === 'external'
          ? !externalDestinations.has(destination as External)
          : !['page', 'section'].includes(type) || !internal
      )
        return;
      if (!ctaIds.has(cta) && cta !== 'navigation') return;
      const result: Payload = {
        ...base,
        section,
        cta_id: cta,
        destination,
        destination_type: type,
      };
      const inquiryType = inquiry(fields.inquiry_type);
      if (inquiryType) result.inquiry_type = inquiryType;
      return result;
    }
    case 'outbound_click':
    case 'whatsapp_click':
    case 'event_click': {
      if (!section || !sectionId.test(section) || !destination) return;
      if (
        name === 'outbound_click' &&
        externalDestinations.has(destination as External)
      )
        return { ...base, section, destination };
      if (name === 'whatsapp_click' && destination === 'whatsapp_community')
        return { ...base, section, destination };
      if (
        name === 'event_click' &&
        page === 'community' &&
        destination === 'luma' &&
        /^evt-[a-zA-Z0-9]{15}$/.test(fields.event_id ?? '') &&
        fields.event_id
      )
        return { ...base, section, destination, event_id: fields.event_id };
    }
  }
}

export function track<K extends keyof SiteEvents>(
  name: K,
  params: SiteEvents[K],
) {
  if (!listeners.size) return;
  const safe = sanitize(name, params);
  if (safe) for (const listener of listeners) listener({ name, params: safe });
}

export function trackPage({ page, detail }: PageContext) {
  track('page_view', { page });
  if (page === 'labs' && detail)
    track('product_view', { page, product_id: detail });
  if (page === 'research' && detail)
    track('research_view', { page, research_id: detail });
}

const linkedDocuments = new WeakSet<Document>();
export function trackLinks(root: Document) {
  if (linkedDocuments.has(root)) return;
  linkedDocuments.add(root);
  const onLink = (event: MouseEvent) => {
    if (!listeners.size || !(event.target instanceof Element)) return;
    const current = pageContext(location.pathname);
    if (!current || current.page === 'privacy') return;
    const link = event.target.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    const { page } = current;
    const nearest = link.closest('[id]')?.id ?? '';
    const section = link.closest('.site-header')
      ? 'header'
      : link.closest('footer')
        ? 'footer'
        : sectionId.test(nearest)
          ? nearest
          : (link.closest<HTMLElement>('section[id]')?.id ?? 'main');
    const cta = link.dataset.cta;
    if (link.origin !== location.origin) {
      if (link.protocol !== 'https:' || link.username || link.password) return;
      const destination: External | undefined =
        link.hostname === 'chat.whatsapp.com'
          ? 'whatsapp_community'
          : ['luma.com', 'lu.ma'].includes(link.hostname)
            ? 'luma'
            : page === 'team' && link.hasAttribute('data-professional-link')
              ? 'professional_profile'
              : current.detail &&
                  page === 'labs' &&
                  link.hasAttribute('data-resource-link')
                ? 'product_resource'
                : current.detail &&
                    page === 'research' &&
                    link.hasAttribute('data-resource-link')
                  ? 'research_resource'
                  : undefined;
      if (!destination) return;
      track('outbound_click', { page, section, destination });
      if (destination === 'whatsapp_community')
        track('whatsapp_click', { page, section, destination });
      const eventId = link.dataset.eventId;
      if (page === 'community' && destination === 'luma' && eventId)
        track('event_click', { page, section, destination, event_id: eventId });
      if (cta)
        track('cta_click', {
          page,
          section,
          cta_id: cta,
          destination,
          destination_type: 'external',
        });
      return;
    }
    const target = pageContext(link.pathname);
    if (!target || (!cta && section !== 'header' && section !== 'footer'))
      return;
    const hash = link.hash.slice(1);
    const path = target.detail
      ? `/${target.page === 'labs' ? 'ai-labs' : 'investigacion'}/`
      : target.path;
    track('cta_click', {
      page,
      section,
      cta_id: cta ?? 'navigation',
      destination: sectionId.test(hash) ? `${path}#${hash}` : path,
      destination_type:
        target.path === current.path && hash ? 'section' : 'page',
      inquiry_type: inquiry(link.dataset.inquiryType),
    });
  };
  root.addEventListener('click', onLink);
  root.addEventListener('auxclick', (event) => {
    if (event.button === 1) onLink(event);
  });
}

// One emission per non-empty edit session; never retain the input or queue a
// pre-consent interaction for transmission after consent.
export function directorySearch(page: Directory) {
  let reported = false;
  return (hasQuery: boolean) => {
    if (!hasQuery) reported = false;
    else if (!reported) {
      reported = true;
      track('search_use', { page });
    }
  };
}
