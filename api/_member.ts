// Firestore checks the login token: a false or expired one can't read its own profile.
const PROJECT = process.env.VITE_FIREBASE_PROJECT_ID;
export const FIRESTORE = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

export const reply = (status: number, body: object) => Response.json(body, { status });

export const getMember = async (request: Request): Promise<{ uid: string; isAdmin: boolean } | null> => {
    const token = request.headers.get('authorization')?.replace(/^Bearer /, '');
    if (!token) return null;

    let uid: string | undefined;
    try {
        uid = JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).user_id;
    } catch {
        return null;
    }
    if (!uid) return null;

    const response = await fetch(`${FIRESTORE}/users/${encodeURIComponent(uid)}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!response.ok) return null;
    const profile = (await response.json()) as { fields?: { isAdmin?: { booleanValue?: boolean } } };
    return { uid, isAdmin: profile.fields?.isAdmin?.booleanValue === true };
};
