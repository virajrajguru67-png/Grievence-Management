import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { useNotifications, useUnreadCount, useNotificationSubscription } from '@/hooks/useNotifications';

interface NotificationContextType {
  unreadCount: number;
  isLoading: boolean;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { data: notifications } = useNotifications(user?.id || '', true);
  const { data: unreadCount = 0 } = useUnreadCount(user?.id || '');
  useNotificationSubscription(user?.id || '');

  return (
    <NotificationContext.Provider value={{ unreadCount, isLoading: false }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotificationContext() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
}

