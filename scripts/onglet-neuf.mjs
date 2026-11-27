// onglet-neuf.mjs — ouvrir une page dans Playwright en survivant à un onglet planté (défaut 47, 2026-11-27).
// Un onglet Chromium planté (« Page crashed », « frame was detached », mémoire saturée) n'est jamais remplacé : toutes
// les pages suivantes « ne chargeaient pas » (31 faux échecs sur le site 13 ; correctif repris de
// nordicdebtcalc.com/scripts/check-url-propre.mjs). En cas d'erreur : onglet neuf, 2 s, un nouvel essai, une fois.
// Usage : `[page, resp, cause] = await aller(page, url, { waitUntil: 'load' }, (neuve) => neuve.on(…))`
// `prep` remet sur l'onglet neuf ce que l'appelant avait posé sur l'ancien (écouteurs, délai par défaut).
export async function aller(page, url, opts, prep = () => {}) {
  try { return [page, await page.goto(url, opts), '']; } catch (e) {
    const cause = String(e.message || e).split('\n')[0];
    const ctx = page.context(); await page.close().catch(() => {});
    const neuve = await ctx.newPage(); prep(neuve);
    await new Promise((r) => setTimeout(r, 2000));
    try { return [neuve, await neuve.goto(url, opts), '']; } catch { return [neuve, null, cause]; }
  }
}
