// This release updates existing seeded plans once. Keep custom products,
// owner sort order, flags and categories. Do not resurrect deleted rows.
export const catalogUpdate = '2026-12-02-plan-prices';

export function upgradeProducts(products, categories, seeds) {
  const defaults = new Map(seeds.map((plan) => [plan.id, plan]));
  let hasSeedPlans = false;
  const result = products.map((plan) => {
    const update = defaults.get(plan.id);
    if (!update) return plan;
    hasSeedPlans = true;
    if (!update.enabled) return { ...plan, enabled: false };
    return { ...plan, name: update.name, price: update.price };
  });

  const plus = defaults.get('gemini-plus-5tb-family-12-months');
  if (hasSeedPlans && !result.some((plan) => plan.id === plus.id) &&
      categories.some((category) => category.id === plus.category)) {
    result.push({ ...plus });
  }
  return result;
}
