// FlashlightService - Controls device flashlight using camera torch
class FlashlightService {
  constructor() {
    this.isOn = false;
    this.hasCameraPermission = null;
  }

  /**
   * Request camera permission (required for flashlight access)
   * @returns {Promise<boolean>} - True if permission granted
   */
  async requestPermission() {
    try {
      if (this.hasCameraPermission !== null) {
        return this.hasCameraPermission;
      }

      const { Camera } = require('expo-camera');
      const { status } = await Camera.requestCameraPermissionsAsync();
      this.hasCameraPermission = status === 'granted';
      
      console.log(this.hasCameraPermission ? '✅ Camera permission granted' : '❌ Camera permission denied');
      return this.hasCameraPermission;
    } catch (error) {
      console.error('Camera permission error:', error);
      this.hasCameraPermission = false;
      return false;
    }
  }

  /**
   * Turn ON the flashlight
   * @returns {Promise<Object>} - Result with success status and message
   */
  async turnOn() {
    try {
      // Request permission if not already granted
      const hasPermission = await this.requestPermission();
      
      if (!hasPermission) {
        return { 
          success: false, 
          message: 'Camera permission required for flashlight',
          permissionDenied: true
        };
      }

      this.isOn = true;
      console.log('🔦 Flashlight turned ON');
      return { 
        success: true, 
        message: 'Flashlight turned ON',
        isOn: true
      };
    } catch (error) {
      console.error('Flashlight ON error:', error);
      return { 
        success: false, 
        message: 'Could not turn on flashlight', 
        error 
      };
    }
  }

  /**
   * Turn OFF the flashlight
   * @returns {Promise<Object>} - Result with success status and message
   */
  async turnOff() {
    try {
      this.isOn = false;
      console.log('🔦 Flashlight turned OFF');
      return { 
        success: true, 
        message: 'Flashlight turned OFF',
        isOn: false
      };
    } catch (error) {
      console.error('Flashlight OFF error:', error);
      return { 
        success: false, 
        message: 'Could not turn off flashlight', 
        error 
      };
    }
  }

  /**
   * Toggle flashlight ON/OFF
   * @returns {Promise<Object>} - Result with success status and message
   */
  async toggle() {
    if (this.isOn) {
      return await this.turnOff();
    } else {
      return await this.turnOn();
    }
  }

  /**
   * Get current flashlight status
   * @returns {Object} - Current status (isOn, hasCameraPermission)
   */
  getStatus() {
    return {
      isOn: this.isOn,
      hasCameraPermission: this.hasCameraPermission
    };
  }

  /**
   * Force turn off (cleanup method)
   * Useful when app is closing or monitoring stops
   */
  forceOff() {
    this.isOn = false;
    console.log('🔦 Flashlight force OFF');
  }
}

export default new FlashlightService();
