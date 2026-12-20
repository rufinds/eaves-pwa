import { useEffect, useMemo } from 'react';
import { router } from 'expo-router';
import { ArtistsSection } from '@/components/home/ArtistsSection';
import { ComingUpSection } from '@/components/home/ComingUpSection';
import { FollowingSection } from '@/components/home/FollowingSection';
import { ForYouSection } from '@/components/home/ForYouSection';
import { FriendsSection } from '@/components/home/FriendsSection';
import { HomeHeader } from '@/components/home/HomeHeader';
import { HomeSkeleton } from '@/components/home/HomeSkeleton';
import { TonightSection } from '@/components/home/TonightSection';
import { StyledButton } from '@/components/StyledButton';
import { LoadingScreen } from '@/components/LoadingScreen';
import { EmptyState, Screen, Stack } from '@/components/primitives';
import { useAuthStore } from '@/state/useAuthStore';
import { useProfileStore } from '@/state/useProfileStore';
import { useFeedStore } from '@/state/useFeedStore';
import { useHealthStore } from '@/state/useHealthStore';
import { useItemStore } from '@/state/useItemStore';
import { getGreeting } from '@/utils/eventFormat';
import { splitTonight } from '@/utils/eventTime';
import { filterStudentEvents } from '@/utils/filterStudentEvents';

/**
 * Displays the authenticated home only after profile preferences have loaded and filters its event lists.
 * Story_001 gates event loading; Story_005 applies preference changes without refetching.
 */
export default function HomeScreen() {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const items = useItemStore((state) => state.items);
  const isLoading = useItemStore((state) => state.isLoading);
  const error = useItemStore((state) => state.error);
  const loadItems = useItemStore((state) => state.loadItems);
  const checkConnection = useHealthStore((state) => state.checkConnection);
  const feed = useFeedStore();
  const userId = user?.id;
  const profileIsLoading = useProfileStore((state) => state.isLoading);
  const profileIsLoaded = useProfileStore((state) => state.isLoaded);
  const profileError = useProfileStore((state) => state.error);
  const showStudentEvents = useProfileStore((state) => state.showStudentEvents);
  const loadProfile = useProfileStore((state) => state.loadProfile);

  useEffect(() => {
    if (!profileIsLoaded) return;
    void loadItems();
    void checkConnection();
  }, [profileIsLoaded, loadItems, checkConnection]);

  const { loadFeed } = feed;
  useEffect(() => {
    if (profileIsLoaded && userId !== undefined) void loadFeed(userId);
  }, [profileIsLoaded, userId, loadFeed]);

  const visibleItems = useMemo(
    () => filterStudentEvents(items, showStudentEvents),
    [items, showStudentEvents],
  );
  const visibleForYou = useMemo(
    () => filterStudentEvents(feed.forYou, showStudentEvents),
    [feed.forYou, showStudentEvents],
  );
  const visibleFriendsEvents = useMemo(
    () => filterStudentEvents(feed.friendsEvents, showStudentEvents),
    [feed.friendsEvents, showStudentEvents],
  );
  const visibleFollowing = useMemo(
    () => {
      const visibleIds = new Set(
        filterStudentEvents(feed.following.map(({ item }) => item), showStudentEvents)
          .map(({ id }) => id),
      );
      return feed.following.filter(({ item }) => visibleIds.has(item.id));
    },
    [feed.following, showStudentEvents],
  );

  const { now, tonight, upcoming } = useMemo(() => {
    const snapshot = new Date();
    return { now: snapshot, ...splitTonight(visibleItems, snapshot) };
  }, [visibleItems]);

  const nextItem = tonight[0] ?? upcoming[0];
  const greeting = `${getGreeting(now)}${user !== null ? `, ${user.name}` : ''}!`;
  const subGreeting =
    nextItem !== undefined ? `Next up: ${nextItem.title}` : 'What happens in Leuven?';

  const openItem = (id: string) => router.push({ pathname: '/details/[id]', params: { id } });
  const retryFeed = () => {
    if (userId !== undefined) void loadFeed(userId);
  };
  const retryProfile = () => {
    if (userId !== undefined) void loadProfile(userId, true);
  };

  if (profileIsLoading && !profileIsLoaded) return <LoadingScreen />;
  if (profileError !== null) {
    return (
      <Screen>
        <EmptyState
          title="Couldn't load profile"
          description={profileError}
          action={<StyledButton label="Try again" onPress={retryProfile} variant="secondary" />}
        />
      </Screen>
    );
  }
  if (!profileIsLoaded) return <LoadingScreen />;

  return (
    <Screen>
      <Stack gap="lg">
        <Stack gap="sm">
          <HomeHeader
            greeting={greeting}
            subGreeting={subGreeting}
            onLogout={() => void logout()}
            onSettings={() => router.push('/settings')}
          />
        </Stack>

        {isLoading && visibleItems.length === 0 && <HomeSkeleton />}

        {error !== null && visibleItems.length === 0 && (
          <EmptyState
            title="Couldn't load events"
            description={error}
            action={<StyledButton label="Try again" onPress={() => void loadItems()} variant="secondary" />}
          />
        )}

        {!isLoading && error === null && visibleItems.length === 0 && (
          <EmptyState title="No upcoming events" description="Check back soon." />
        )}

        <TonightSection items={tonight} onPressItem={openItem} />
        <ForYouSection
          items={visibleForYou}
          rsvps={feed.myRsvps}
          status={feed.status.forYou}
          onPressItem={openItem}
          onRetry={retryFeed}
        />
        <ComingUpSection items={upcoming} onPressItem={openItem} />
        <FriendsSection
          items={visibleFriendsEvents}
          rsvps={feed.myRsvps}
          onPressItem={openItem}
        />
        <FollowingSection
          entries={visibleFollowing}
          status={feed.status.following}
          onPressItem={openItem}
          onRetry={retryFeed}
        />
        <ArtistsSection artists={feed.artists} status={feed.status.artists} onRetry={retryFeed} />
      </Stack>
    </Screen>
  );
}