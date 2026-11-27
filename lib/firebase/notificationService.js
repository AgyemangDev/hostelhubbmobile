import * as Notifications from 'expo-notifications';
import studentHub from '../../services/studentHub';
import { refreshNotifications } from '../../hooks/notification/useAnnouncements';
import { Alert, Platform } from 'react-native';
import Toast from 'react-native-toast-message';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { toAppRoute, needsLogin, savePendingLink } from '../../utils/links';
import { auth } from './FirebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Opening a notification once, on the right screen ────────────────────────
// Expo can report the same tap twice (live listener + last-response check)
// and keeps returning the last tap on every later launch, so each
// notification is opened only once, remembered by its id.
const HANDLED_KEY = 'notifications:lastHandledId';
let lastHandledId = null;

async function claimNotification(response) {
  const id = response?.notification?.request?.identifier;
  if (!id) return true;
  if (lastHandledId === id) return false;
  try {
    if ((await AsyncStorage.getItem(HANDLED_KEY)) === id) {
      lastHandledId = id;
      return false;
    }
    await AsyncStorage.setItem(HANDLED_KEY, id);
  } catch {}
  lastHandledId = id;
  return true;
}

/** Resolves once Firebase has restored (or ruled out) the signed-in session. */
const authReady = () => new Promise((resolve) => {
  const stop = onAuthStateChanged(auth, () => {
    stop();
    resolve();
  });
});

const FALLBACK_ROUTE = '/';
const BOOKINGS_ROUTE = '/(tabs)/(bookings)';
const PAID_BOOKING_DETAILS_ROUTE = '/(tabs)/(bookings)/PaidBookingDetails';
const NOTIFICATIONS_ROUTE = '/NotificationScreen';

const notificationService = {
  registerForPushNotifications: async (userId) => {
    if (!Device.isDevice) {
      console.log('⚠️ Not a physical device, skipping notification registration');
      return null;
    }
    
    if (!userId) {
      console.warn('⚠️ User ID required to register notifications');
      return null;
    }
    
    try {
      console.log('📱 Checking notification permissions...');
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      console.log('Current permission status:', existingStatus);
      
      if (existingStatus !== 'granted') {
        console.log('🔐 Requesting notification permissions...');
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
        console.log('New permission status:', status);
      }
      
      if (finalStatus !== 'granted') {
        console.log('❌ Notification permission denied');
        return null;
      }
      
      console.log('✅ Getting Expo push token...');
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: Constants.expoConfig?.extra?.eas?.projectId,
      });
      
      console.log('✅ Expo push token obtained:', token.data);
      
      // Return token - backend will store it via patchUserData
      return token.data;
    } catch (error) {
      console.error('❌ Error registering notifications:', error);
      return null;
    }
  },

  // Show prompt to enable notifications
  promptForNotifications: (onEnable) => {
    Alert.alert(
      '🔔 Enable Notifications',
      'Stay updated with booking confirmations, special offers, and important updates. Enable notifications now?',
      [
        {
          text: 'Later',
          style: 'cancel',
        },
        {
          text: 'Enable',
          onPress: onEnable,
        },
      ]
    );
  },

  // Safe navigation handler with error catching
  handleNotificationNavigation: (data) => {
    const notificationData = data?.data || data;
    const notificationType = notificationData?.type || notificationData?.action;
    if (!notificationData || (!notificationType && !notificationData.url)) {
      console.warn('No navigation data in notification');
      return;
    }

    // Preferred: the backend sends data.url (a HostelHubb path or link), routed
    // with the same table as shared links so every tap lands on the right screen.
    const route = notificationData?.url ? toAppRoute(notificationData.url) : null;
    if (route) {
      if (needsLogin(notificationData.url) && !auth.currentUser) {
        savePendingLink(notificationData.url);
      }
      setTimeout(() => {
        try {
          router.push(route);
        } catch (navError) {
          console.error('Notification navigation failed:', navError);
        }
      }, 300);
      return;
    }

    // Older notifications without a url: route by type.
    try {
      console.log('Handling notification navigation:', notificationData);

      setTimeout(() => {
        try {
          switch (notificationType) {
            case 'booking_cancelled':
            case 'booking_successful':
            case 'booking_accepted':
              if (notificationData.bookingId) {
                router.push({
                  pathname: PAID_BOOKING_DETAILS_ROUTE,
                  params: { bookingId: String(notificationData.bookingId) },
                });
              } else {
                console.warn('No bookingId in notification data');
                router.push(BOOKINGS_ROUTE);
              }
              break;

            case 'hostel_advertisement':
              if (notificationData.hostelId) {
                router.push({
                  pathname: "/hostel/[id]",
                  params: { id: String(notificationData.hostelId) }
                });
              } else {
                console.warn('No hostelId in notification data');
                router.push(FALLBACK_ROUTE);
              }
              break;

            case 'storage_about_to_pickup':
            case 'storage_picked_up':
            case 'storage_delivered':
            case 'storage_status':
            case 'about_to_pickup':
            case 'picked_up':
            case 'completed':
            case 'delivered':
              router.push(BOOKINGS_ROUTE);
              break;

            case 'notifications':
              router.push(NOTIFICATIONS_ROUTE);
              break;

            default:
              console.warn('Unknown notification type:', notificationType);
              router.push(FALLBACK_ROUTE);
          }
        } catch (navError) {
          console.error('Navigation error:', navError);
          router.replace(FALLBACK_ROUTE);
        }
      }, 100);
    } catch (error) {
      console.error('Error in handleNotificationNavigation:', error);
    }
  },
  
  // Set up notification handlers
  listenToNotifications: () => {
    // Configure notification handler
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
    
    // Handle notifications received while app is in foreground
    const foregroundSubscription = Notifications.addNotificationReceivedListener(notification => {
      try {
        // Update the bell and the notification list.
        refreshNotifications();
        
        Toast.show({
          type: 'success',
          position: 'top',
          text1: notification.request.content.title || 'New notification',
          text2: notification.request.content.body || '',
          visibilityTime: 4000,
          autoHide: true,
        });
      } catch (error) {
        console.error('Error handling foreground notification:', error);
      }
    });
    
    // Handle notification taps
    const responseSubscription = Notifications.addNotificationResponseReceivedListener(response => {
      try {
        console.log('Notification tapped:', response);
        
        const data = response.notification.request.content.data;
        claimNotification(response).then(async (fresh) => {
          if (!fresh) return;
          // Opening it counts as reading it.
          if (data?.notificationId) studentHub.markRead(data.notificationId).catch(() => {}).finally(refreshNotifications);
          await authReady();
          notificationService.handleNotificationNavigation(data);
        });
      } catch (error) {
        console.error('Error handling notification tap:', error);
        setTimeout(() => {
          try {
            router.push('/');
          } catch (navError) {
            console.error('Fallback navigation failed:', navError);
          }
        }, 100);
      }
    });

    // Expo delivers a notification tap that launched a cold app through the
    // last-response API rather than the live response listener.
    Notifications.getLastNotificationResponseAsync()
      .then(async (response) => {
        if (!response || !(await claimNotification(response))) return;
        const data = response.notification?.request?.content?.data;
        await authReady();
        // Cold start: put Home underneath first, so Back from the opened
        // screen goes Home instead of to the launch splash.
        // (Signed-out taps on members-only links are saved and opened after sign-in.)
        if (auth.currentUser) {
          try { router.replace('/(tabs)/(index)'); } catch {}
        }
        if (data?.notificationId) studentHub.markRead(data.notificationId).catch(() => {}).finally(refreshNotifications);
        notificationService.handleNotificationNavigation(data);
      })
      .catch((error) => {
        console.error('Error reading cold-start notification response:', error);
      });
    
    return () => {
      try {
        foregroundSubscription.remove();
        responseSubscription.remove();
      } catch (error) {
        console.error('Error removing notification listeners:', error);
      }
    };
  },
  
  // Reset badge count
  resetBadgeCount: async () => {
    try {
      await Notifications.setBadgeCountAsync(0);
    } catch (error) {
      console.error('Error resetting badge count:', error);
    }
  },
};

export default notificationService;