import { Linking } from 'react-native';

class PhoneService {
  async openDialer(phoneNumber) {
    try {
      const url = `tel:${phoneNumber}`;
      await Linking.openURL(url);
      return { success: true, message: 'Dialer opened successfully' };
    } catch (error) {
      console.error('Error opening dialer:', error);
      return { success: false, message: 'Could not open dialer', error };
    }
  }

  async callEmergency(phoneNumber = '0713044686') {
    return await this.openDialer(phoneNumber);
  }
}

export default new PhoneService();
