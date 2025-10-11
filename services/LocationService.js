import * as Location from 'expo-location';

class LocationService {
  constructor() {
    this.isTracking = false;
    this.currentLocation = null;
    this.currentSpeed = 0;
    this.onLocationUpdate = null;
  }

  async requestPermission() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        return { success: true, message: 'Location permission granted' };
      } else {
        return { success: false, message: 'Location permission denied' };
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return { success: false, message: 'Error requesting location permission', error };
    }
  }

  async startTracking(onLocationUpdate) {
    try {
      this.onLocationUpdate = onLocationUpdate;
      this.isTracking = true;

      await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000,
          distanceInterval: 1,
        },
        this.handleLocationUpdate.bind(this)
      );

      return { success: true, message: 'Location tracking started' };
    } catch (error) {
      console.error('Error starting location tracking:', error);
      return { success: false, message: 'Error starting location tracking', error };
    }
  }

  handleLocationUpdate(location) {
    this.currentLocation = location;
    
    if (location.coords.speed !== null) {
      this.currentSpeed = location.coords.speed * 3.6; // Convert m/s to km/h
    }

    if (this.onLocationUpdate) {
      this.onLocationUpdate({
        location: this.currentLocation,
        speed: this.currentSpeed
      });
    }
  }

  stopTracking() {
    this.isTracking = false;
    this.onLocationUpdate = null;
  }

  getCurrentLocation() {
    return this.currentLocation;
  }

  getCurrentSpeed() {
    return this.currentSpeed;
  }

  getStatus() {
    return {
      isTracking: this.isTracking,
      hasLocation: !!this.currentLocation,
      speed: this.currentSpeed
    };
  }
}

export default new LocationService();
