import { auth } from './firebase';

// Call this after approving, changing or deleting an event, so the search shows the same events as the site.
export const syncSearch = async (): Promise<number> => {
    const token = await auth.currentUser?.getIdToken();
    const response = await fetch('/api/sync-search', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message ?? 'The search could not be updated.');
    return result.events;
};
