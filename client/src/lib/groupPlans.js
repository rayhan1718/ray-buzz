// Sort/filter individual plans first; the first match supplies each card's
// displayed price. Keep all available durations accessible inside that card.
export const serviceKey = (plan) => JSON.stringify([plan.category, plan.name.trim().toLowerCase()]);

export function groupPlans(products) {
  const groups = new Map();
  for (const plan of products) {
    const key = serviceKey(plan);
    if (!groups.has(key)) groups.set(key, { key, plans: [] });
    groups.get(key).plans.push(plan);
  }
  for (const group of groups.values()) {
    group.plans.sort((a, b) => a.durationMonths - b.durationMonths || a.sortOrder - b.sortOrder);
  }
  return groups;
}

export function matchingGroups(sortedPlans, groups) {
  const matches = new Map();
  for (const plan of sortedPlans) {
    const key = serviceKey(plan);
    if (!matches.has(key)) matches.set(key, { ...groups.get(key), initialId: plan.id });
  }
  return [...matches.values()];
}
