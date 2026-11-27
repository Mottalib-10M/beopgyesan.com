/** Tour 11 (testeur 1) : le bandeau du 지급명령 gardait « 1,000만 원… 72,680원 » quand le lecteur tapait 1 500만.
 *  Le chiffre d'exemple d'un bandeau dont l'outil calcule ce chiffre est entre <!--ex--> : étiqueté et caché à la saisie. */
import { describe, expect, it } from 'vitest';
import { pageById } from '../src/lib/guides';
import { helpers } from '../src/lib/helpers';
import { exempleEnLigne } from '../src/lib/exemple-page';

const MONTANT = /\d[\d,]*\s?(만\s?)?원|₩\s?\d/;
const PAGES = ['jigeup-myeongnyeong', 'minsa-sosong', 'haego-yego-sudang', 'byeonhosa-biyong'];

describe('bandeau : aucun montant d’exemple en dur hors <!--ex-->', () => {
  for (const id of PAGES) for (const lang of ['ko', 'en'] as const) it(`${id} ${lang}`, () => {
    const p = pageById(id)!;
    const intro = (p[lang].intro as (h: ReturnType<typeof helpers>) => string)(helpers(lang));
    const [avant, ex, apres = ''] = intro.split(/<!--\/?ex-->/);
    expect(ex, 'passage d’exemple').toBeDefined();
    expect(MONTANT.test(ex)).toBe(true);
    expect(MONTANT.test(avant + apres), avant + apres).toBe(false);
    const html = exempleEnLigne(intro, p.mini!, lang);
    expect(html).toContain(`data-exemple-texte="${p.mini}"`);
    expect(html).toContain(lang === 'ko' ? '예시' : 'Example');
  });
  it('지급명령 : 72,680원 seulement dans l’exemple', () => {
    const intro = (pageById('jigeup-myeongnyeong')!.ko.intro as (h: ReturnType<typeof helpers>) => string)(helpers('ko'));
    expect(intro.split('<!--ex-->')[0]).not.toMatch(/72,680/);
  });
});
