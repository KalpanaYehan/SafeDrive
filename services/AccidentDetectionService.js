import { Accelerometer } from 'expo-sensors';

class AccidentDetectionService {
  constructor() {
    this.isMonitoring = false;
    this.threshold = 0.5;
    this.speedThreshold = 0.1;
    this.onAccidentDetected = null;
  }

  startMonitoring(onAccidentDetected, onSensorDataUpdate) {
    this.isMonitoring = true;
    this.onAccidentDetected = onAccidentDetected;
    this.onSensorDataUpdate = onSensorDataUpdate;
    
    Accelerometer.setUpdateInterval(200);
    Accelerometer.addListener(this.handleAccelerometerData.bind(this));
  }

  stopMonitoring() {
    this.isMonitoring = false;
    this.onAccidentDetected = null;
    this.onSensorDataUpdate = null;
    Accelerometer.removeAllListeners();
  }

  handleAccelerometerData(data) {
    if (!this.isMonitoring) return;

    const { x, y } = data;
    const horizontalMagnitude = Math.sqrt(x * x + y * y);
    
    // Always update sensor data for UI display
    if (this.onSensorDataUpdate) {
      this.onSensorDataUpdate({ x, y, z: data.z });
    }
    
    // Check if acceleration exceeds threshold
    if (horizontalMagnitude > this.threshold) {
      // Trigger accident detection callback
      if (this.onAccidentDetected) {
        this.onAccidentDetected({
          magnitude: horizontalMagnitude,
          data: { x, y, z: data.z }
        });
      }
    }
  }

  setThreshold(threshold) {
    this.threshold = threshold;
  }

  setSpeedThreshold(speedThreshold) {
    this.speedThreshold = speedThreshold;
  }

  getStatus() {
    return {
      isMonitoring: this.isMonitoring,
      threshold: this.threshold,
      speedThreshold: this.speedThreshold
    };
  }
}

export default new AccidentDetectionService();
