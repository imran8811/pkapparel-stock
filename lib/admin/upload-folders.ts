/** Folders admin images are uploaded to: the same as the API's ImageStore::FOLDERS. */
export const UPLOAD_FOLDERS = ["pages", "stock"] as const;

export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];
