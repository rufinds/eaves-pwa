import type { Item } from '../types/Item';
import { filterStudentEvents } from './filterStudentEvents';

function makeItem(id: string, isStudent: boolean): Item {
  return {
    id,
    title: id,
    description: '',
    imageUrl: null,
    category: 'Other',
    startsAt: '2026-12-20T20:00:00Z',
    endsAt: null,
    venueName: null,
    city: null,
    address: null,
    postalCode: null,
    latitude: null,
    longitude: null,
    price: null,
    minAge: null,
    genres: [],
    genreKeys: [],
    ticketUrl: null,
    status: 'scheduled',
    isStudent,
    venueId: null,
    organizerId: null,
    organizerDirectoryId: null,
    organizerDisplayName: null,
    goingCount: 0,
    interestedCount: 0,
    friendsAttending: [],
  };
}

const items = [makeItem('public-1', false), makeItem('student-1', true), makeItem('public-2', false)];

describe('filterStudentEvents', () => {
  it('removes student items while retaining non-student items when disabled (Story_005)', () => {
    expect(filterStudentEvents(items, false).map(({ id }) => id)).toEqual([
      'public-1',
      'public-2',
    ]);
  });

  it('retains all items when student events are enabled (Story_005)', () => {
    expect(filterStudentEvents(items, true)).toEqual(items);
  });
});
