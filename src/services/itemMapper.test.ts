import { toItem, toItemFromView } from './itemMapper';

const requiredRow = {
  id: 'event-1',
  title: 'Event',
  start_datetime: '2026-12-20T20:00:00Z',
  is_student: true,
};

describe('itemMapper student classification', () => {
  it('maps and validates is_student from table and materialized-view rows (Story_005)', () => {
    expect(toItem(requiredRow)?.isStudent).toBe(true);
    expect(toItemFromView(requiredRow)?.isStudent).toBe(true);
    const invalidRow = { ...requiredRow, is_student: 'true' };
    expect(toItem(invalidRow)).toBeNull();
    expect(toItemFromView(invalidRow)).toBeNull();
  });
});
