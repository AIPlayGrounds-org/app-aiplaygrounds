import {
  buttonFullWidthClass,
  buttonShapeClass,
  buttonSizes,
  buttonVariants,
} from '../components/ui/button';
import { badgeSizes, badgeVariants } from '../components/ui/badge';
import {
  buttonIcon,
  components,
  selection,
  snippet,
  variantKey,
} from './catalog';

const search = document.querySelector<HTMLInputElement>('#gallery-search');
const status = document.getElementById('catalog-status');
const articles = [
  ...document.querySelectorAll<HTMLElement>('[data-gallery-component]'),
];
const nav = new Map(
  [...document.querySelectorAll<HTMLElement>('[data-nav-component]')].map(
    (item) => [item.dataset.navComponent, item],
  ),
);
const motionExamples = [
  ...document.querySelectorAll<HTMLElement>('[data-motion-search]'),
];
const motionNav = new Map(
  [...document.querySelectorAll<HTMLElement>('[data-motion-nav]')].map(
    (item) => [item.dataset.motionNav, item],
  ),
);

search?.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  let count = 0;
  for (const article of articles) {
    const visible = Boolean(
      article.querySelector('h3')?.textContent?.toLowerCase().includes(query) ||
      article
        .querySelector('h3 + p')
        ?.textContent?.toLowerCase()
        .includes(query),
    );
    article.hidden = !visible;
    const navItem = nav.get(article.dataset.galleryComponent);
    if (navItem) navItem.hidden = !visible;
    if (visible) count++;
  }
  let patterns = 0;
  for (const example of motionExamples) {
    const visible =
      example.dataset.motionSearch?.toLowerCase().includes(query) ?? false;
    example.hidden = !visible;
    const navItem = motionNav.get(example.dataset.motionDemo);
    if (navItem) navItem.hidden = !visible;
    if (visible) patterns++;
  }
  if (status)
    status.textContent = query
      ? `${count} componentes y ${patterns} patrones de movimiento.`
      : '';
});

function markLocation() {
  for (const item of document.querySelectorAll('.gallery-sidebar nav a')) {
    if (item.getAttribute('href') === window.location.hash)
      item.setAttribute('aria-current', 'location');
    else item.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', markLocation);
markLocation();

const themes = document.querySelectorAll<HTMLElement>('[data-gallery-theme]');
const frames = document.querySelectorAll<HTMLElement>('[data-gallery-frame]');
const theme = document.querySelector<HTMLSelectElement>('#preview-theme');
const width = document.querySelector<HTMLSelectElement>('#preview-width');

function luminance(color: string) {
  const rgb = color.match(/^#([\da-f]{6})$/i)?.[1].match(/../g);
  if (!rgb) return NaN;
  return rgb.reduce((sum, part, i) => {
    const value = Number.parseInt(part, 16) / 255;
    return (
      sum +
      [0.2126, 0.7152, 0.0722][i] *
        (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
}

function renderTokens() {
  for (const output of document.querySelectorAll<HTMLOutputElement>(
    '[data-token]',
  )) {
    const value = getComputedStyle(output)
      .getPropertyValue(output.dataset.token ?? '')
      .trim();
    output.value = value.startsWith('#') ? value.toUpperCase() : value;
  }
  for (const output of document.querySelectorAll<HTMLOutputElement>(
    '[data-contrast]',
  )) {
    const styles = getComputedStyle(output);
    const [a, b] = (output.dataset.contrast ?? '')
      .split(' ')
      .map((token) => luminance(styles.getPropertyValue(token).trim()));
    const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    output.value = `${ratio.toFixed(2)}:1${ratio >= 4.5 ? ' · AA texto' : ''}`;
  }
}

function applyTheme(value: string) {
  for (const region of themes) region.dataset.theme = value;
  for (const field of document.querySelectorAll<HTMLInputElement>(
    '.play-controls input[name="theme"]',
  ))
    field.value = value;
  renderTokens();
}
function applyWidth(value: string) {
  for (const frame of frames)
    frame.style.setProperty(
      '--preview-width',
      value === 'auto' ? '100%' : `${value}px`,
    );
  for (const field of document.querySelectorAll<HTMLInputElement>(
    '.play-controls input[name="viewport"]',
  ))
    field.value = value;
}
theme?.addEventListener('change', () => applyTheme(theme.value));
width?.addEventListener('change', () => applyWidth(width.value));

function applyClass(
  element: Element,
  classes: Record<string, string>,
  previous: string,
  next: string,
) {
  if (classes[previous]) element.classList.remove(classes[previous]);
  if (classes[next]) element.classList.add(classes[next]);
}

const controls = new Map(
  articles.flatMap((article) => {
    const name = article.dataset.galleryComponent ?? '';
    const form = article.querySelector<HTMLFormElement>('.play-controls');
    const frame = article.querySelector('[data-gallery-frame]');
    const code = article.querySelector('pre code');
    if (!form || !frame || !code || !components[name]?.controls) return [];
    const templates = new Map(
      [
        ...article.querySelectorAll<HTMLTemplateElement>(
          'template[data-variant-key]',
        ),
      ].map((template) => [template.dataset.variantKey, template]),
    );
    const icons = new Map(
      [
        ...article.querySelectorAll<HTMLTemplateElement>(
          'template[data-variant-icon]',
        ),
      ].map((template) => [
        template.dataset.variantIcon,
        template.content.querySelector('svg'),
      ]),
    );
    return [[name, { form, frame, code, templates, icons }] as const];
  }),
);

function renderExample(
  name: string,
  control: NonNullable<ReturnType<typeof controls.get>>,
  params: URLSearchParams,
) {
  const values = selection(components[name], params);
  const defaults = selection(components[name], new URLSearchParams());
  const template = control.templates.get(variantKey(name, values));
  if (!template) return;
  const content = document.importNode(template.content, true);
  const atom = content.firstElementChild;

  if (atom instanceof HTMLElement && name === 'Button') {
    applyClass(atom, buttonVariants, defaults.variant, values.variant);
    applyClass(atom, buttonSizes, defaults.size, values.size);
    atom.dataset.variant = values.variant;
    atom.dataset.size = values.size;
    const iconOnly = values.icon === 'only';
    const initialShape = buttonShapeClass(undefined, iconOnly);
    const shape =
      values.shape === 'default'
        ? undefined
        : (values.shape as 'square' | 'circle');
    const selectedShape = buttonShapeClass(shape, iconOnly);
    if (initialShape) atom.classList.remove(initialShape);
    if (selectedShape) atom.classList.add(selectedShape);
    atom.classList.toggle(buttonFullWidthClass, values.width === 'full');
    const icon = control.icons.get(values.symbol);
    if (values.icon !== 'none' && icon) {
      atom
        .querySelector(':scope > svg')
        ?.replaceWith(document.importNode(icon, true));
      const motion = buttonIcon(values.symbol).motion;
      if (motion) atom.dataset.iconMotion = motion;
      else delete atom.dataset.iconMotion;
    }
  }
  if (atom instanceof HTMLElement && name === 'Badge') {
    applyClass(atom, badgeVariants, defaults.variant, values.variant);
    applyClass(atom, badgeSizes, defaults.size, values.size);
    atom.dataset.badge = values.variant;
    atom.dataset.badgeSize = values.size;
  }

  for (const [key, value] of Object.entries(values)) {
    const select = control.form.elements.namedItem(key);
    if (select instanceof HTMLSelectElement) select.value = value;
  }
  control.frame.replaceChildren(content);
  control.code.textContent = snippet(name, values);
}

let activeComponent: string | null = null;
function restoreControls() {
  const params = new URLSearchParams(window.location.search);
  for (const [select, key, apply] of [
    [theme, 'theme', applyTheme],
    [width, 'viewport', applyWidth],
  ] as const) {
    if (!select) continue;
    select.value =
      [...select.options].find((option) => option.value === params.get(key))
        ?.value ?? select.options[0].value;
    apply(select.value);
  }
  const name = params.get('component');
  if (activeComponent && activeComponent !== name) {
    const previous = controls.get(activeComponent);
    if (previous)
      renderExample(activeComponent, previous, new URLSearchParams());
  }
  const control = name && controls.get(name);
  if (name && control) renderExample(name, control, params);
  activeComponent = name;
  markLocation();
}

for (const control of controls.values()) {
  control.form.addEventListener('submit', (event) => {
    event.preventDefault();
    const url = new URL(control.form.action);
    for (const [key, value] of new FormData(control.form))
      if (typeof value === 'string') url.searchParams.set(key, value);
    if (url.href !== window.location.href)
      window.history.pushState(null, '', url);
    restoreControls();
  });
}
window.addEventListener('popstate', restoreControls);
restoreControls();

for (const button of document.querySelectorAll<HTMLButtonElement>(
  '[data-copy]',
)) {
  let timer = 0;
  button.addEventListener('click', async () => {
    const code = document.getElementById(button.dataset.copy ?? '');
    const feedback = button.nextElementSibling;
    if (!code || !feedback) return;
    window.clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.innerText);
      feedback.textContent = 'Código copiado.';
    } catch {
      feedback.textContent =
        'No se pudo copiar. Selecciona el código para copiarlo.';
    }
    timer = window.setTimeout(() => {
      feedback.textContent = '';
    }, 3500);
  });
}

for (const trigger of document.querySelectorAll<HTMLButtonElement>(
  '[data-gallery-dialog]',
)) {
  trigger.addEventListener('click', () => {
    const dialog = document.getElementById(trigger.dataset.galleryDialog ?? '');
    if (dialog instanceof HTMLDialogElement) dialog.showModal();
  });
}

for (const toggle of document.querySelectorAll('[data-gallery-view]')) {
  const buttons = toggle.querySelectorAll<HTMLButtonElement>(
    'button[data-set-view]',
  );
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const item of buttons)
        item.setAttribute('aria-pressed', String(button === item));
    });
  }
}
