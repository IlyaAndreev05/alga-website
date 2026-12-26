import { tariffs, type Tariffs } from '../config/tariffs.ts';

type Group = { name: string; anchor: string; operations: Tariffs['operations'] };

/** Keep the source order and the original deep link to each group's first operation. */
function groupOperations(operations: Tariffs['operations']) {
  const groups = new Map<string, Group>();
  for (const item of operations) {
    const group = groups.get(item.group);
    if (group) group.operations.push(item);
    else
      groups.set(item.group, {
        name: item.group,
        anchor: 'group-' + item.id.toLowerCase(),
        operations: [item],
      });
  }
  return Array.from(groups.values());
}

export const tariffGroups = groupOperations(tariffs.operations);
