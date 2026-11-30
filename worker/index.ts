import { websiteForms, type WebsiteForm } from '../src/data/website-forms.ts';
import { type FormBindings } from './form-config.ts';
import { websiteForm } from './forms.ts';

type Env = Cloudflare.Env & FormBindings;
const formRoutes = Object.entries(websiteForms) as [
  WebsiteForm,
  (typeof websiteForms)[WebsiteForm],
][];

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const { pathname } = new URL(request.url);

    for (const [form, { endpoint }] of formRoutes) {
      if (pathname === endpoint || pathname === `${endpoint}/availability`)
        return websiteForm(request, env, form);
    }

    if (pathname === '/api' || pathname.startsWith('/api/')) {
      return Response.json(
        { error: 'not_found' },
        {
          status: 404,
          headers: { 'Cache-Control': 'no-store' },
        },
      );
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
