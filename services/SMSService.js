import * as SMS from 'expo-sms';
import { Platform } from 'react-native';

// Import react-native-sms for automatic sending (only works in built APK)
let SmsAndroid;
try {
  SmsAndroid = require('react-native-sms').default;
} catch (e) {
  console.log('react-native-sms not available (Expo Go)');
}

class SMSService {
  async sendAccidentAlert(phoneNumber, location, speed) {
    try {
      const currentTime = new Date().toLocaleString();
      
      let message = `🚨 ACCIDENT ALERT 🚨\n\n`;
      message += `Time: ${currentTime}\n`;
      message += `Speed: ${speed.toFixed(1)} km/h\n`;
      
      if (location) {
        const lat = location.coords.latitude.toFixed(6);
        const lng = location.coords.longitude.toFixed(6);
        message += `Location: ${lat}, ${lng}\n`;
        message += `Google Maps: https://maps.google.com/?q=${lat},${lng}`;
      } else {
        message += `Location: Not available`;
      }

      // Use automatic SMS sending if available (built APK)
      if (Platform.OS === 'android' && SmsAndroid) {
        return await this.sendAutomaticSMS(phoneNumber, message);
      } else {
        // Fallback to expo-sms (opens SMS composer) for Expo Go or iOS
        return await this.sendInteractiveSMS(phoneNumber, message);
      }
    } catch (error) {
      console.error('SMS Error:', error);
      return { success: false, message: 'Could not send SMS', error };
    }
  }

  // Automatic SMS (no user interaction) - Android only, works in built APK
  async sendAutomaticSMS(phoneNumber, message) {
    return new Promise((resolve) => {
      try {
        console.log('📱 Sending automatic SMS to:', phoneNumber);
        
        SmsAndroid.autoSend(
          phoneNumber,
          message,
          (fail) => {
            console.error('❌ Automatic SMS failed:', fail);
            resolve({ 
              success: false, 
              message: 'Failed to send automatic SMS',
              error: fail 
            });
          },
          (success) => {
            console.log('✅ Automatic SMS sent successfully');
            resolve({ 
              success: true, 
              message: 'Accident alert SMS sent automatically!' 
            });
          }
        );
      } catch (error) {
        console.error('❌ Automatic SMS error:', error);
        resolve({ 
          success: false, 
          message: 'Could not send automatic SMS', 
          error 
        });
      }
    });
  }

  // Interactive SMS (opens SMS composer) - Fallback for Expo Go or iOS
  async sendInteractiveSMS(phoneNumber, message) {
    try {
      const isAvailable = await SMS.isAvailableAsync();
      if (!isAvailable) {
        throw new Error('SMS service is not available on this device');
      }

      console.log('📱 Opening SMS composer for:', phoneNumber);
      const result = await SMS.sendSMSAsync([phoneNumber], message);
      
      if (result.result === 'sent') {
        return { success: true, message: 'SMS composer opened' };
      } else {
        return { success: false, message: 'SMS composer cancelled' };
      }
    } catch (error) {
      console.error('❌ Interactive SMS error:', error);
      return { success: false, message: 'Could not open SMS composer', error };
    }
  }

  async isAvailable() {
    try {
      if (Platform.OS === 'android' && SmsAndroid) {
        // Automatic SMS available
        return true;
      } else {
        // Check if interactive SMS is available
        return await SMS.isAvailableAsync();
      }
    } catch (error) {
      console.error('SMS availability check error:', error);
      return false;
    }
  }
}

export default new SMSService();
