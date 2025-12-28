import { apiClient } from '@/integrations/api/client';

export interface Notification {
  id: string;
  user_id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

export const notificationService = {
  async getByUser(unreadOnly = false) {
    const params = unreadOnly ? '?unread_only=true' : '';
    return apiClient.get<Notification[]>(`/notifications${params}`);
  },

  async markAsRead(id: string) {
    return apiClient.patch<Notification>(`/notifications/${id}/read`, {});
  },

  async markAllAsRead() {
    return apiClient.patch('/notifications/read-all', {});
  },

  async getUnreadCount() {
    const response = await apiClient.get<{ count: number }>('/notifications/unread-count');
    return response.count;
  },

  async delete(id: string) {
    return apiClient.delete(`/notifications/${id}`);
  },

  // Polling for notifications (replaces Supabase Realtime)
  subscribeToNotifications(userId: string, callback: (payload: any) => void) {
    // Check if user is authenticated
    const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
    if (!token || !userId) {
      return {
        unsubscribe: () => {}
      };
    }

    let isPolling = true;
    let consecutiveErrors = 0;
    const MAX_CONSECUTIVE_ERRORS = 5;

    const poll = async () => {
      if (!isPolling) return;

      // Check token again before polling
      const currentToken = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
      if (!currentToken) {
        isPolling = false;
        return;
      }

      try {
        const notifications = await this.getByUser(true);
        consecutiveErrors = 0; // Reset error count on success
        
        if (notifications.length > 0) {
          notifications.forEach(notification => {
            callback({ new: notification });
          });
        }
      } catch (error: any) {
        consecutiveErrors++;
        
        // Only log if it's not a network error or if we've had multiple consecutive errors
        if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
          console.warn('Notification polling stopped after multiple failures. Backend may be unavailable.');
          isPolling = false; // Stop polling after too many errors
        } else if (error.message && !error.message.includes('Failed to fetch') && !error.message.includes('NetworkError')) {
          // Log non-network errors immediately
          console.error('Error polling notifications:', error);
        }
        // Silently ignore network errors (backend might be down temporarily)
      }
    };

    // Poll immediately, then set interval
    poll();
    const interval = setInterval(poll, 30000); // Poll every 30 seconds (less aggressive)

    return {
      unsubscribe: () => {
        isPolling = false;
        clearInterval(interval);
      }
    };
  },
};
