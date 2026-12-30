import { doc, getDoc } from 'firebase/firestore';
import { usersCol } from '../services/firebase';
import { Author } from '../types/Forum.types';

// Read the profile again before writing: the database only accepts the current name and photo.
export const getAuthor = async (uid: string): Promise<Author> => {
    const profile = (await getDoc(doc(usersCol, uid))).data();
    if (!profile) throw new Error('Your profile was not found.');

    return {
        authorId: uid,
        authorName: profile.displayName,
        authorPhotoURL: profile.photoURL,
        authorIsAdmin: !!profile.isAdmin
    };
};
