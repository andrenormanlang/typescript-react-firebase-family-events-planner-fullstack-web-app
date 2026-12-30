// Two people can upload a file with the same name, and existing files can't be replaced.
export const uniqueFileName = (file: File) => `${crypto.randomUUID()}-${file.name}`;
