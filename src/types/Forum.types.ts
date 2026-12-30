import { Timestamp } from 'firebase/firestore';

// Saved on the topic or post itself, so nobody needs to read another person's profile.
// Older topics and posts only have an authorId.
export type Author = {
    authorId: string;
    authorName?: string;
    authorPhotoURL?: string;
    authorIsAdmin?: boolean;
};

export type Forum = {
    id: string;
    title: string;
    description: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

export type Topic = Author & {
    id: string;
    title: string;
    description: string;
    forumId: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
};

export type Post = Author & {
    id: string;
    title: string;
    content: string;
    topicId: string;
    imageUrl?: string;
    createdAt: Timestamp;
    updatedAt: Timestamp;
};
