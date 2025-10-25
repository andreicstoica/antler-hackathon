import { ProfileFormData } from '../types/profile';

// Serializable version of form data (without File objects)
export interface SerializableFormData {
    name: string;
    email: string;
    bio: string;
    interests: string[];
    photoPreview: string | null;
}

export interface SavedFormState {
    currentStep: number;
    formData: SerializableFormData;
}

const STORAGE_KEYS = {
    FORM_STATE: 'profile-form-state',
    PROFILE_ID: 'profile-id',
} as const;

// Convert ProfileFormData to SerializableFormData
export function serializeFormData(formData: ProfileFormData): SerializableFormData {
    return {
        name: formData.name,
        email: formData.email,
        bio: formData.bio,
        interests: formData.interests,
        photoPreview: formData.photoPreview,
    };
}

// Convert SerializableFormData back to ProfileFormData (without File)
export function deserializeFormData(serialized: SerializableFormData): Omit<ProfileFormData, 'photoFile'> {
    return {
        name: serialized.name,
        email: serialized.email,
        bio: serialized.bio,
        interests: serialized.interests,
        photoPreview: serialized.photoPreview,
    };
}

// Save form state to localStorage
export function saveFormState(currentStep: number, formData: ProfileFormData): void {
    try {
        const serializedData = serializeFormData(formData);
        const state: SavedFormState = {
            currentStep,
            formData: serializedData,
        };
        localStorage.setItem(STORAGE_KEYS.FORM_STATE, JSON.stringify(state));
    } catch (error) {
        console.warn('Failed to save form state to localStorage:', error);
    }
}

// Load form state from localStorage
export function loadFormState(): SavedFormState | null {
    try {
        const saved = localStorage.getItem(STORAGE_KEYS.FORM_STATE);
        if (!saved) return null;

        const state = JSON.parse(saved) as SavedFormState;
        return state;
    } catch (error) {
        console.warn('Failed to load form state from localStorage:', error);
        return null;
    }
}

// Clear form state from localStorage
export function clearFormState(): void {
    try {
        localStorage.removeItem(STORAGE_KEYS.FORM_STATE);
    } catch (error) {
        console.warn('Failed to clear form state from localStorage:', error);
    }
}

// Save profile ID after successful submission
export function saveProfileId(profileId: string): void {
    try {
        localStorage.setItem(STORAGE_KEYS.PROFILE_ID, profileId);
    } catch (error) {
        console.warn('Failed to save profile ID to localStorage:', error);
    }
}

// Load saved profile ID
export function loadProfileId(): string | null {
    try {
        return localStorage.getItem(STORAGE_KEYS.PROFILE_ID);
    } catch (error) {
        console.warn('Failed to load profile ID from localStorage:', error);
        return null;
    }
}

// Clear profile ID
export function clearProfileId(): void {
    try {
        localStorage.removeItem(STORAGE_KEYS.PROFILE_ID);
    } catch (error) {
        console.warn('Failed to clear profile ID from localStorage:', error);
    }
}

// Clear all saved data
export function clearAllData(): void {
    clearFormState();
    clearProfileId();
}
