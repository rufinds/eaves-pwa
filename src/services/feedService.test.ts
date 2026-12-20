import { getForYou } from './feedService';
import { getMyRsvps } from './rsvpService';
import { getFollows, getFriendIds, getProfiles, getUserGenres } from './socialService';
import { selectIn } from './queryHelpers';
import { supabase } from './supabase';

jest.mock('./supabase', () => ({ supabase: { from: jest.fn() } }));
jest.mock('./rsvpService', () => ({ getMyRsvps: jest.fn() }));
jest.mock('./socialService', () => ({
  getFollows: jest.fn(),
  getFriendIds: jest.fn(),
  getProfiles: jest.fn(),
  getUserGenres: jest.fn(),
}));
jest.mock('./queryHelpers', () => ({ selectIn: jest.fn() }));

interface ViewRow {
  id: string;
  title: string;
  start_datetime: string;
  end_datetime: string;
  is_student: boolean;
}

function createViewQuery(rows: ViewRow[]) {
  const response = { data: rows, error: null };
  const query = {
    select: jest.fn(),
    gt: jest.fn(),
    lte: jest.fn(),
    order: jest.fn(),
    then: (onfulfilled: (value: typeof response) => unknown) => Promise.resolve(response).then(onfulfilled),
  };
  query.select.mockReturnValue(query);
  query.gt.mockReturnValue(query);
  query.lte.mockReturnValue(query);
  query.order.mockReturnValue(query);
  return query;
}

const viewRows: ViewRow[] = [
  {
    id: 'student-event',
    title: 'Fred Gata',
    start_datetime: '2026-12-21T20:00:00Z',
    end_datetime: '2026-12-22T02:00:00Z',
    is_student: true,
  },
  {
    id: 'public-event',
    title: 'Public event',
    start_datetime: '2026-12-22T20:00:00Z',
    end_datetime: '2026-12-23T02:00:00Z',
    is_student: false,
  },
];

describe('getForYou student-event preference (Story_005)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(getFollows).mockResolvedValue({ artistIds: [], organizerIds: [], venueIds: [] });
    jest.mocked(getFriendIds).mockResolvedValue([]);
    jest.mocked(getProfiles).mockResolvedValue(new Map());
    jest.mocked(getUserGenres).mockResolvedValue([]);
    jest.mocked(getMyRsvps).mockResolvedValue([]);
    jest.mocked(selectIn).mockResolvedValue([]);
    jest.mocked(supabase.from).mockReturnValue(createViewQuery(viewRows) as never);
  });

  it('removes student events from materialized-view results when the preference is false', async () => {
    const items = await getForYou('user-1', false);

    expect(items.map(({ id }) => id)).toEqual(['public-event']);
  });

  it('retains student events when the preference is true', async () => {
    const items = await getForYou('user-1', true);

    expect(items.map(({ id }) => id)).toEqual(['student-event', 'public-event']);
  });
});
