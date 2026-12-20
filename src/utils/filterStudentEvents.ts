import type { Item } from '../types/Item';

/**
 * Returns loaded items allowed by the user's student-event visibility preference.
 * Story_005: filtering is derived from current state so preference changes need no refetch.
 */
export function filterStudentEvents(items: readonly Item[], showStudentEvents: boolean): Item[] {
  return showStudentEvents ? [...items] : items.filter((item) => !item.isStudent);
}
