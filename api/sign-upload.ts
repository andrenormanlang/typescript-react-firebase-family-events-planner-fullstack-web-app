import { createHash } from 'node:crypto';
import { getMember, reply } from './_member.js';

// Lets a logged-in member upload one picture straight to Cloudinary, without the secret leaving the server.
// The signature fixes the folder and the file types, and Cloudinary refuses it after an hour.

const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;

export const sign = (params: Record<string, string>, secret: string) => {
    const text = Object.keys(params)
        .sort()
        .map((key) => `${key}=${params[key]}`)
        .join('&');
    return createHash('sha1')
        .update(text + secret)
        .digest('hex');
};

export async function POST(request: Request) {
    const member = await getMember(request);
    if (!member) return reply(403, { message: 'You must be logged in to upload a picture.' });
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) return reply(500, { message: 'The Cloudinary keys are missing.' });

    const { kind } = (await request.json().catch(() => ({}))) as { kind?: string };
    const folder = { event: 'funit/events', forum: 'funit/forum', profile: `funit/users/${member.uid}` }[kind ?? ''];
    if (!folder) return reply(400, { message: 'Unknown kind of picture.' });

    const params = { allowed_formats: 'jpg,png,webp,gif,avif,heic', folder, timestamp: String(Math.floor(Date.now() / 1000)) };
    return reply(200, {
        url: `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        fields: { ...params, api_key: CLOUDINARY_API_KEY, signature: sign(params, CLOUDINARY_API_SECRET) }
    });
}
