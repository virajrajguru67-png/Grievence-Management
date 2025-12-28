import { useState, useEffect } from 'react';
import { toast } from 'sonner';

export interface UserPreferences {
    emailNotifications: boolean;
    browserNotifications: boolean;
    marketingEmails: boolean;
}

const DEFAULT_PREFERENCES: UserPreferences = {
    emailNotifications: true,
    browserNotifications: false,
    marketingEmails: false,
};

export function usePreferences(userId: string | undefined) {
    const [preferences, setPreferences] = useState<UserPreferences>(DEFAULT_PREFERENCES);
    const [isLoading, setIsLoading] = useState(true);

    // Load preferences from localStorage on mount
    useEffect(() => {
        if (!userId) {
            setIsLoading(false);
            return;
        }

        try {
            const stored = localStorage.getItem(`user_preferences_${userId}`);
            if (stored) {
                setPreferences(JSON.parse(stored));
            }
        } catch (error) {
            console.error('Failed to load preferences:', error);
        } finally {
            setIsLoading(false);
        }
    }, [userId]);

    const updatePreference = async (key: keyof UserPreferences, value: boolean) => {
        if (!userId) return;

        // Optimistic update
        const newPreferences = { ...preferences, [key]: value };
        setPreferences(newPreferences);

        // Save to localStorage
        try {
            localStorage.setItem(`user_preferences_${userId}`, JSON.stringify(newPreferences));

            // Simulating network delay for realism if this were a real API
            // await new Promise(resolve => setTimeout(resolve, 300));

            toast.success('Preferences saved');
        } catch (error) {
            console.error('Failed to save preferences:', error);
            toast.error('Failed to save preference');
            // Revert on error
            setPreferences(preferences);
        }
    };

    return {
        preferences,
        isLoading,
        updatePreference,
    };
}
