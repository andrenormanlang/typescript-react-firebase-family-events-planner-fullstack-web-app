import { auth } from './firebase';

const MAX_SIZE = 10 * 1024 * 1024; // Cloudinary's limit on the free plan

export const uploadImage = async (file: File, kind: 'event' | 'forum' | 'profile'): Promise<string> => {
    if (file.size > MAX_SIZE) throw new Error('The picture is larger than 10 MB.');

    const token = await auth.currentUser?.getIdToken();
    const permission = await fetch('/api/sign-upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind })
    });
    const signed = await permission.json().catch(() => ({}));
    if (!permission.ok) throw new Error(signed.message ?? 'The picture could not be uploaded.');

    const form = new FormData();
    Object.entries<string>(signed.fields).forEach(([name, value]) => form.append(name, value));
    form.append('file', file);

    const upload = await fetch(signed.url, { method: 'POST', body: form });
    const result = await upload.json().catch(() => ({}));
    if (!upload.ok) throw new Error('The picture could not be uploaded. Try a JPG, PNG or WebP file.');

    // Let Cloudinary choose the lightest format and a sensible size
    return result.secure_url.replace('/upload/', '/upload/f_auto,q_auto,c_limit,w_1200/');
};
