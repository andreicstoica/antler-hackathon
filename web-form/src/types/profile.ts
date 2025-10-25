export interface Profile {
    id: string;
    name: string;
    email: string;
    bio: string;
    interests: string[];
    photo_url: string;
    created_at: string;
}

export interface ProfileFormData {
    name: string;
    email: string;
    bio: string;
    interests: string[];
    photoFile: File | null;
    photoPreview: string | null;
}
