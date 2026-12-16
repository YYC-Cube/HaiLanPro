import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, PrivacyLevel } from '@/types';

interface UserSettings {
  privacyMode: boolean;
  discreetNotifications: boolean;
  biometricLogin: boolean;
  dataRetentionDays: number;
}

interface UserContextType {
  user: UserProfile;
  settings: UserSettings;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  updateProfile: (newProfile: Partial<UserProfile>) => void;
  logout: () => void;
}

const defaultSettings: UserSettings = {
  privacyMode: false,
  discreetNotifications: true,
  biometricLogin: false,
  dataRetentionDays: 30,
};

const defaultProfile: UserProfile = {
  id: "user_demo_001",
  username: "Alex Chen",
  email: "alex.chen@example.com",
  avatarUrl: undefined,
  preferences: {
    theme: 'system',
    privacyMode: false,
    biometricEnabled: false,
    autoDeleteHistory: true,
    autoDeleteDays: 30,
    privacyLevel: PrivacyLevel.STANDARD,
  },
  createdAt: "2023-11-15T00:00:00Z",
  isMember: true,
  memberLevel: "plus",
  tier: "Gold",
  memberSince: "2023-11-15",
};

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile>(defaultProfile);
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);

  // Load from local storage on mount
  useEffect(() => {
    try {
      const storedSettings = localStorage.getItem('hailan_user_settings');
      if (storedSettings) {
        setSettings(JSON.parse(storedSettings));
      }
    } catch (e) {
      console.warn('Failed to load settings from localStorage:', e);
    }
  }, []);

  // Save to local storage on change
  useEffect(() => {
    try {
      localStorage.setItem('hailan_user_settings', JSON.stringify(settings));
    } catch (e) {
      console.warn('Failed to save settings to localStorage:', e);
    }
  }, [settings]);

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const updateProfile = (newProfile: Partial<UserProfile>) => {
    setUser(prev => ({ ...prev, ...newProfile }));
  };

  const logout = () => {
    // Clear sensitive data
    localStorage.removeItem('hailan_user_settings');
    // In a real app, this would clear auth tokens
    window.location.href = '/welcome';
  };

  return (
    <UserContext.Provider value={{ user, settings, updateSettings, updateProfile, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}