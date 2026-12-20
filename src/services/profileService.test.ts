import { supabase } from '@/services/supabase';
import { getProfile, saveProfileNames } from '@/services/profileService';

jest.mock('@/services/supabase', () => ({
  supabase: { from: jest.fn() },
}));

interface QueryResult {
  data: unknown;
  error: { message: string } | null;
}

function createQuery(result: QueryResult) {
  const query = {
    select: jest.fn(),
    update: jest.fn(),
    eq: jest.fn(),
    maybeSingle: jest.fn().mockResolvedValue(result),
  };
  query.select.mockReturnValue(query);
  query.update.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  return query;
}

const mockFrom = (supabase as unknown as { from: jest.Mock }).from;

describe('profileService', () => {
  beforeEach(() => {
    mockFrom.mockReset();
  });

  it('loads the signed-in user profile and preference (Story_001)', async () => {
    const profileQuery = createQuery({
      data: {
        id: 'user-1',
        first_name: 'Ari',
        last_name: 'Lee',
        profile_picture_url: 'https://example.test/profile.jpg',
      },
      error: null,
    });
    const preferenceQuery = createQuery({ data: { show_student_events: false }, error: null });
    mockFrom.mockImplementation((table: string) => (
      table === 'users' ? profileQuery : preferenceQuery
    ));

    await expect(getProfile('user-1')).resolves.toEqual({
      firstName: 'Ari',
      lastName: 'Lee',
      profilePictureUrl: 'https://example.test/profile.jpg',
      showStudentEvents: false,
    });
    expect(profileQuery.eq).toHaveBeenCalledWith('id', 'user-1');
    expect(preferenceQuery.eq).toHaveBeenCalledWith('user_id', 'user-1');
  });

  it('rejects a failed profile read (Story_001)', async () => {
    const profileQuery = createQuery({ data: null, error: { message: 'read failed' } });
    const preferenceQuery = createQuery({ data: { show_student_events: true }, error: null });
    mockFrom.mockImplementation((table: string) => (
      table === 'users' ? profileQuery : preferenceQuery
    ));

    await expect(getProfile('user-1')).rejects.toThrow('read failed');
  });

  it('rejects an invalid loaded preference (Story_001)', async () => {
    const profileQuery = createQuery({ data: { id: 'user-1' }, error: null });
    const preferenceQuery = createQuery({ data: { show_student_events: 'false' }, error: null });
    mockFrom.mockImplementation((table: string) => (
      table === 'users' ? profileQuery : preferenceQuery
    ));

    await expect(getProfile('user-1')).rejects.toThrow('Invalid student-event preference');
  });

  it('updates both names for the authenticated user and waits for row confirmation (Story_002)', async () => {
    const updateQuery = createQuery({ data: { id: 'user-1' }, error: null });
    mockFrom.mockReturnValue(updateQuery);

    await expect(saveProfileNames('user-1', 'Ari', 'Lee')).resolves.toBeUndefined();
    expect(mockFrom).toHaveBeenCalledWith('users');
    expect(updateQuery.update).toHaveBeenCalledWith({ first_name: 'Ari', last_name: 'Lee' });
    expect(updateQuery.eq).toHaveBeenCalledWith('id', 'user-1');
    expect(updateQuery.select).toHaveBeenCalledWith('id');
  });

  it.each([
    ['', 'Lee', 'First name cannot be empty.'],
    ['Ari', ' \t ', 'Last name cannot be empty.'],
  ] as const)('rejects an empty name before updating (Story_002)', async (firstName, lastName, message) => {
    await expect(saveProfileNames('user-1', firstName, lastName)).rejects.toThrow(message);
    expect(mockFrom).not.toHaveBeenCalled();
  });

  it('rejects failed or unconfirmed updates (Story_002)', async () => {
    mockFrom.mockReturnValueOnce(createQuery({ data: null, error: { message: 'write failed' } }));
    await expect(saveProfileNames('user-1', 'Ari', 'Lee')).rejects.toThrow('write failed');

    mockFrom.mockReturnValueOnce(createQuery({ data: null, error: null }));
    await expect(saveProfileNames('user-1', 'Ari', 'Lee')).rejects.toThrow(
      'Profile update was not confirmed',
    );
  });
});
