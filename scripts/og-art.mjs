import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import ts from 'typescript';

// Cargar las geometrías reales del sitio, sin copiar ni modificar sus fuentes.
const source = await readFile(
  'src/components/site/compact-hero-art.ts',
  'utf8',
);
const moduleText = ts
  .transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ESNext,
    },
  })
  .outputText.replace(
    "'./geo-editorial-landscapes'",
    JSON.stringify(
      pathToFileURL(resolve('src/components/site/geo-editorial-landscapes.ts'))
        .href,
    ),
  );
const { compactHeroArt, researchSnow } = await import(
  `data:text/javascript;base64,${Buffer.from(moduleText).toString('base64')}`
);
const tokens = await readFile('src/styles/tokens.css', 'utf8');
const colors = Object.fromEntries(
  [...tokens.matchAll(/--geo-([\w-]+):\s*(#[\da-f]{6});/gi)].map(
    ([, name, color]) => [name, color],
  ),
);

function surfaces(layers) {
  return layers
    .flat()
    .map(({ d, fill, opacity }) => {
      const tone = fill.match(/^var\(--geo-([\w-]+)\)$/)?.[1];
      if (!tone || !colors[tone])
        throw new Error(`Color Geo desconocido: ${fill}`);
      return `<path d="${d}" fill="${colors[tone]}" opacity="${opacity}"/>`;
    })
    .join('');
}

// Los fondos amplían los terrenos; la figura original mantiene escala uniforme.
function compact(variant, backdrop, snowy = false) {
  let art = '';
  for (const [index, layer] of compactHeroArt[variant].entries()) {
    art += surfaces([layer]);
    if (snowy && researchSnow[index]) {
      const cap = researchSnow[index];
      art += `<clipPath id="snow-${index}"><path d="${cap.silhouette}"/></clipPath><g clip-path="url(#snow-${index})">${surfaces([cap.shapes])}</g>`;
    }
  }
  return `${backdrop}
    <defs><linearGradient id="join" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="white" stop-opacity="0"/><stop offset="1" stop-color="white"/></linearGradient><mask id="blend" maskUnits="userSpaceOnUse" x="0" y="0" width="640" height="340"><rect width="640" height="340" fill="url(#join)"/></mask></defs>
    <g transform="translate(594 307) scale(.95)" mask="url(#blend)">${art}</g>`;
}

export const artwork = {
  inicio: {
    background: '#f8f3e9',
    art: `<path fill="#e0d7ed" d="M0 470L115 391L193 429L291 337L385 409L484 363L577 431L667 354L750 414L837 343L949 414L1062 359L1200 447V630H0Z"/>
      <path fill="#c1b2d5" d="M0 515L122 418L204 468L318 376L412 457L501 405L605 485L708 390L797 462L895 379L1004 466L1104 405L1200 481V630H0Z"/>
      <path fill="#a99dbf" d="M0 489L112 437L204 467L318 376L283 463L393 519L487 463L586 526L672 470L797 462L895 379L868 464L1004 466L1104 405L1200 481V630H0Z"/>
      <path fill="#dbd9e8" d="M419 503L735 503L974 630H226Z"/>
      <path fill="#ede9f0" d="M466 524L700 524L742 531L433 531ZM384 553L781 553L819 561L361 561ZM316 592L875 592L907 600H285Z"/>
      <path fill="#82749e" d="M0 489L132 478L251 518L364 558L226 630H0ZM1200 481L1088 465L984 508L849 551L974 630H1200Z"/>
      <path fill="#9a8bae" d="M0 552L141 519L260 548L338 573L226 630H0ZM1200 544L1081 513L967 540L885 573L974 630H1200Z"/>`,
  },
  empresas: {
    background: '#f2f4eb',
    art: `<path fill="#dce5d2" d="M0 463L120 383L222 426L318 350L427 423L540 374L630 444L736 356L848 426L963 372L1081 427L1200 375V630H0Z"/>
      <path fill="#b8cbb0" d="M0 509L151 429L261 477L370 400L475 465L594 420L694 484L817 404L928 467L1060 407L1200 479V630H0Z"/>
      <path fill="#9ab598" d="M0 508L151 429L117 503L261 477L370 400L342 486L475 465L594 420L572 495L694 484L817 404L793 489L928 467L1060 407L1200 479V630H0Z"/>
      <path fill="#64886a" d="M0 530L173 501L310 539L449 499L591 543L733 497L869 535L1001 490L1200 516V630H0Z"/>
      <path fill="#f5eed8" d="M553 630L613 587L669 558L714 537L764 523L806 520L768 531L727 552L699 574L675 594L657 630Z"/>
      <path fill="none" stroke="#f5eed8" stroke-width="5" d="M681 573L583 545L494 531M731 550L839 539L901 522"/>`,
  },
  formacion: {
    background: '#f7f2e9',
    art: `<path fill="#e9e1ee" d="M130 366H1070V630H130Z"/>
      <path fill="#dcd9eb" d="M151 385H1049V555H151Z"/>
      <path fill="#c9c2dc" d="M151 524L270 429L342 480L444 408L554 492L650 431L730 486L850 410L1049 510V555H151Z"/>
      <path fill="#bdb0d3" d="M151 547L270 462L342 507L444 441L554 526L650 467L730 523L850 452L1049 536V555H151Z"/>
      <path fill="#f7f2e9" d="M139 376H1061V389H139ZM139 376H152V558H139ZM1048 376H1061V558H1048ZM596 385H607V555H596ZM139 550H1061V565H139Z"/>
      <path fill="#d8c7df" d="M0 588L1200 588V630H0Z"/>
      <path fill="#bba7ce" d="M0 588L161 559H1040L1200 588Z"/>
      <path fill="#665d86" d="M423 452H720L738 573H405Z"/>
      <path fill="#ece8f2" d="M438 466H705L719 558H425Z"/>
      <path fill="#bba7ce" d="M456 486H552V491H456ZM456 500H630V505H456ZM470 514H591V519H470ZM470 528H657V533H470Z"/>
      <path fill="#665d86" d="M405 573H738L771 583H373Z"/>
      <path fill="#f7f2e9" d="M213 555L307 555L322 570H229Z"/>
      <path fill="#665d86" d="M213 555H307V560H218Z"/>
      <path fill="#f7f2e9" d="M850 535H886L882 563H855Z"/>
      <path fill="none" stroke="#f7f2e9" stroke-width="5" d="M885 540Q905 539 899 553Q896 559 883 558"/>`,
  },
  privacidad: {
    background: '#f7f3ea',
    art: `<path fill="#e4dfea" d="M0 479L154 390L270 448L410 361L530 443L657 379L772 445L902 371L1037 441L1200 387V630H0Z"/>
      <path fill="#d1c9db" d="M0 531L149 446L286 500L421 414L558 495L688 431L824 503L955 414L1084 476L1200 437V630H0Z"/>
      <path fill="#b7afc5" d="M0 553L149 446L117 522L286 500L421 414L392 502L558 543L688 431L660 514L824 503L955 414L928 502L1084 476L1200 512V630H0Z"/>
      <path fill="#958ba7" d="M0 570L177 538L324 572L470 536L623 578L788 537L932 567L1068 529L1200 558V630H0Z"/>`,
  },
  'ai-labs': {
    background: '#eaf0e9',
    art: compact(
      'construction',
      `<path fill="${colors['labs-1']}" d="M0 477L116 429L226 446L346 393L456 422L594 347L720 390L800 630H0Z"/><path fill="${colors['labs-3']}" d="M0 545L122 502L263 515L385 464L494 478L594 452L720 630H0Z"/><path fill="${colors['labs-4']}" d="M0 595L134 553L265 571L412 526L594 547L720 630H0Z"/>`,
    ),
  },
  investigacion: {
    background: '#f0ebed',
    art: compact(
      'exploration',
      `<path fill="${colors['research-1']}" d="M0 494L121 391L188 426L285 356L369 430L462 377L594 433L730 630H0Z"/><path fill="${colors['research-3']}" d="M0 540L141 446L229 485L338 401L442 486L552 438L690 630H0Z"/><path fill="${colors['research-4']}" d="M0 581L161 518L292 541L406 486L594 523L700 630H0Z"/>`,
      true,
    ),
  },
  equipo: {
    background: '#eef0e5',
    art: compact(
      'convergence',
      `<path fill="${colors['team-1']}" d="M0 482L133 404L228 441L335 371L445 437L530 399L660 630H0Z"/><path fill="${colors['team-3']}" d="M0 545L158 471L281 501L400 440L546 492L670 630H0Z"/><path fill="${colors.lagoon}" d="M0 572L194 524L343 546L494 513L670 550V630H0Z"/><path fill="${colors['team-4']}" d="M0 574L132 551L245 582L368 630H0Z"/>`,
    ),
  },
  comunidad: {
    background: '#fbf3ee',
    art: compact(
      'connection',
      `<path fill="${colors['coastal-air']}" d="M0 455L122 435L240 446L348 407L479 424L594 393L735 630H0Z"/><path fill="${colors['coastal-water']}" d="M0 500L126 483L248 499L384 461L499 471L594 450L735 630H0Z"/><path fill="${colors['coastal-depth']}" d="M0 556L153 531L283 555L420 520L546 541L645 508L735 630H0Z"/><path fill="${colors['community-3']}" d="M0 573L83 516L154 496L219 529L260 578L155 595L82 592Z"/><path fill="${colors['community-4']}" d="M83 516L154 496L219 529L185 561L136 568Z"/>`,
    ),
  },
};
