import { getCollection } from 'astro:content';

export async function getPastCommunityEvents() {
  const now = Date.now();
  const previous = (
    await getCollection(
      'communityEvents',
      ({ data }) => data.status === 'listed',
    )
  )
    .map(({ data }) => data)
    .filter((event) => Date.parse(event.endAt ?? event.startAt) <= now)
    .sort(
      (a, b) => b.startAt.localeCompare(a.startAt) || a.id.localeCompare(b.id),
    );
  // Editorial pin: Workshop Práctico de Claude Code.
  const featured =
    previous.find(({ id }) => id === 'evt-ZXii0cJ5FuANudM') ??
    previous.find(({ ownedCalendar }) => ownedCalendar);
  return { previous, featured };
}
