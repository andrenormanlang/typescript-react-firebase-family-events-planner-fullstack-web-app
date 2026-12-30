// Copies the approved events to Algolia, so visitors can search them.
// Only admins can start it. Firestore checks the login token and the security rules.

const PROJECT = process.env.VITE_FIREBASE_PROJECT_ID;
const APP_ID = process.env.VITE_ALGOLIA_APP_ID;
const WRITE_KEY = process.env.ALGOLIA_WRITE_API_KEY;
const FIRESTORE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

type Value = { stringValue?: string; timestampValue?: string; booleanValue?: boolean };
type Doc = { name: string; fields: Record<string, Value> };

const reply = (status: number, body: object) => Response.json(body, { status });

const isAdmin = async (token: string) => {
    let uid: string | undefined;
    try {
        uid = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).user_id;
    } catch {
        return false;
    }
    if (!uid) return false;

    // A false or expired token is refused by Firestore here
    const response = await fetch(`${FIRESTORE}/users/${encodeURIComponent(uid)}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) return false;
    return ((await response.json()) as Doc).fields?.isAdmin?.booleanValue === true;
};

const approvedEvents = async () => {
    const response = await fetch(`${FIRESTORE}:runQuery`, {
        method: 'POST',
        body: JSON.stringify({
            structuredQuery: {
                from: [{ collectionId: 'events' }],
                where: { fieldFilter: { field: { fieldPath: 'isApproved' }, op: 'EQUAL', value: { booleanValue: true } } }
            }
        })
    });
    if (!response.ok) throw new Error(`Firestore answered ${response.status}`);
    const rows = (await response.json()) as { document?: Doc }[];

    return rows.flatMap(({ document }) => {
        if (!document) return [];
        const text = (field: string) => document.fields[field]?.stringValue ?? '';
        // Email addresses and other details stay out of the search service
        return {
            objectID: document.name.split('/').pop() as string,
            name: text('name'),
            address: text('address'),
            category: text('category'),
            ageGroup: text('ageGroup'),
            imageUrl: text('imageUrl'),
            eventDateTime: { _seconds: Math.floor(Date.parse(document.fields.eventDateTime?.timestampValue ?? '') / 1000) || 0 }
        };
    });
};

const algolia = async (method: string, path: string, body: object) => {
    const response = await fetch(`https://${APP_ID}.algolia.net/1/indexes/events_index/${path}`, {
        method,
        headers: { 'X-Algolia-Application-Id': APP_ID as string, 'X-Algolia-API-Key': WRITE_KEY as string },
        body: JSON.stringify(body)
    });
    if (!response.ok && response.status !== 404) throw new Error(`Algolia answered ${response.status}`);
    return response.ok ? response.json() : {};
};

export async function POST(request: Request) {
    const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token || !(await isAdmin(token))) return reply(403, { message: 'Only admins can update the search.' });
    if (!APP_ID || !WRITE_KEY) return reply(500, { message: 'The Algolia keys are missing.' });

    try {
        const events = await approvedEvents();
        await algolia('PUT', 'settings', { searchableAttributes: ['name'] });

        const { hits = [] } = (await algolia('POST', 'query', { query: '', hitsPerPage: 1000, attributesToRetrieve: ['objectID'] })) as {
            hits?: { objectID: string }[];
        };
        const approved = new Set(events.map((event) => event.objectID));
        const removed = hits.filter(({ objectID }) => !approved.has(objectID));

        await algolia('POST', 'batch', {
            requests: [
                ...events.map((event) => ({ action: 'updateObject', body: event })),
                ...removed.map(({ objectID }) => ({ action: 'deleteObject', body: { objectID } }))
            ]
        });
        return reply(200, { events: events.length, removed: removed.length });
    } catch (error) {
        console.error('Search update failed:', error instanceof Error ? error.message : error);
        return reply(502, { message: 'The search could not be updated.' });
    }
}
