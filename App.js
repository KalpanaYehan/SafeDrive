import React, { useState, useEffect } from 'react';
import { View, Text, Button, Alert, TouchableOpacity, ScrollView, Modal, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  AlarmService,
  FlashlightService,
  SMSService,
  PhoneService,
  AccidentDetectionService,
  LocationService
} from './services';
import {
  SideMenu,
  SpeedThresholdModal,
  AccelerationThresholdModal,
  ContactModal
} from './ui';
import { AppStyles } from './styles';

export default function App() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [sensorData, setSensorData] = useState({ x: 0, y: 0, z: 0 });
  const [accidentCount, setAccidentCount] = useState(0);
  const [threshold, setThreshold] = useState(0.01);
  const [speedThreshold, setSpeedThreshold] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [isAccidentDetected, setIsAccidentDetected] = useState(false);
  const [countdownTimer, setCountdownTimer] = useState(null);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [location, setLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(false);
  const [isFlashlightOn, setIsFlashlightOn] = useState(false);
  const [isAlarmPlaying, setIsAlarmPlaying] = useState(false);
  
  // UI State
  const [showSideMenu, setShowSideMenu] = useState(false);
  const [showSpeedModal, setShowSpeedModal] = useState(false);
  const [showAccelerationModal, setShowAccelerationModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [torch, setTorch] = useState(false); // Synced with FlashlightService
  const [emergencyContacts, setEmergencyContacts] = useState([
    { name: 'Emergency Contact 1', number: '0713044686' }
  ]);

  useEffect(() => {
    initializeServices();
    return () => {
      if (isMonitoring) {
        AccidentDetectionService.stopMonitoring();
      }
      // Clean up any running countdown timer
      if (countdownTimer) {
        clearInterval(countdownTimer);
      }
    };
  }, [isMonitoring, countdownTimer]);

  const initializeServices = async () => {
    // Initialize location service
    const locationResult = await LocationService.requestPermission();
    if (locationResult.success) {
      setLocationPermission(true);
      await LocationService.startTracking(handleLocationUpdate);
    } else {
      Alert.alert('Permission denied', locationResult.message);
    }
  };

  const handleLocationUpdate = ({ location: newLocation, speed }) => {
    setLocation(newLocation);
    setCurrentSpeed(speed);
  };

  const startMonitoring = () => {
    setIsMonitoring(true);
    AccidentDetectionService.startMonitoring(handleAccidentDetected, handleSensorDataUpdate);
  };

  const handleSensorDataUpdate = (data) => {
    setSensorData(data);
  };

  const stopMonitoring = async () => {
    setIsMonitoring(false);
    AccidentDetectionService.stopMonitoring();
    
    // Clear any running countdown timer
    if (countdownTimer) {
      clearInterval(countdownTimer);
      setCountdownTimer(null);
    }
    
    // Reset accident detection state
    setIsAccidentDetected(false);
    setCountdown(0);
    
    // Stop alarm if playing
    if (isAlarmPlaying) {
      try {
        await AlarmService.stopAlarm();
        setIsAlarmPlaying(false);
      } catch (error) {
        console.error('Error stopping alarm:', error);
      }
    }
    
    // Turn off flashlight if on
    if (torch) {
      await FlashlightService.turnOff();
      setTorch(false);
    }
  };

  const handleAccidentDetected = (accidentData) => {
    const { magnitude, data } = accidentData;
    const isMoving = currentSpeed >= speedThreshold;
    
    if (magnitude > threshold && !isAccidentDetected && isMoving) {
      //setSensorData(data);
      setIsAccidentDetected(true);
      setAccidentCount(prev => prev + 1);
      startCountdown();
    }
  };

  const startCountdown = () => {
    setCountdown(10);
    
    // Start countdown timer IMMEDIATELY (don't wait for alarm/flashlight)
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setCountdownTimer(null);
          // After 10 seconds: open dialer, send SMS (alarm and flashlight still on)
          //handleEmergencyActions();
          setIsAccidentDetected(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    setCountdownTimer(timer);
    
    // Start alarm in background (don't await - let it run async)
    AlarmService.startAlarm()
      .then(() => {
        setIsAlarmPlaying(true);
      })
      .catch(error => {
        console.error('Error starting alarm:', error);
      });
    
    // Start flashlight in background (don't await - let it run async)
    FlashlightService.turnOn()
      .then(result => {
        if (result.success) {
          setTorch(true);
        }
      })
      .catch(error => {
        console.error('Error starting flashlight:', error);
      });
  };

  const handleEmergencyActions = async () => {
    try {
      // Alarm is already playing from startCountdown
      // Just continue with emergency calls and SMS
      
      //Open dialer to first emergency contact
      if (emergencyContacts.length > 0) {
        await PhoneService.openDialer(emergencyContacts[0].number);
      }
      
      //Send SMS to all emergency contacts
      // for (const contact of emergencyContacts) {
      //   await SMSService.sendAccidentAlert(contact.number, location, currentSpeed);
      // }
    } catch (error) {
      console.error('Emergency actions error:', error);
    }
  };

  const cancelAccident = async () => {
    setIsAccidentDetected(false);
    setCountdown(0);
    
    // Clear the countdown timer to prevent emergency actions
    if (countdownTimer) {
      clearInterval(countdownTimer);
      setCountdownTimer(null);
    }
    
    // Stop the alarm since user cancelled
    try {
      await AlarmService.stopAlarm();
      setIsAlarmPlaying(false);
    } catch (error) {
      console.error('Error stopping alarm:', error);
    }
    
    // Stop the flashlight since user cancelled
    try {
      await FlashlightService.turnOff();
      setTorch(false);
    } catch (error) {
      console.error('Error stopping flashlight:', error);
    }
  };

  const toggleMonitoring = () => {
    if (isMonitoring) {
      stopMonitoring();
    } else {
      startMonitoring();
    }
  };

  const openDialer = async () => {
    const result = await PhoneService.callEmergency();
    if (!result.success) {
      Alert.alert('Error', result.message);
    }
  };

  const sendAccidentSMS = async () => {
    const result = await SMSService.sendAccidentAlert('0713044686', location, currentSpeed);
    if (result.success) {
      Alert.alert('Success', result.message);
    } else {
      Alert.alert('Error', result.message);
    }
  };

  const toggleFlashlight = async () => {
    try {
      const result = await FlashlightService.toggle();
      
      if (result.success) {
        setIsFlashlightOn(result.isOn);
        setTorch(result.isOn); // Sync with torch state
        Alert.alert('Flashlight', result.message);
      } else if (result.permissionDenied) {
        Alert.alert('Permission Denied', 'Camera permission is required for flashlight');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      console.error('Flashlight toggle error:', error);
      Alert.alert('Error', 'Could not toggle flashlight');
    }
  };

  const playAlarmSound = async () => {
    try {
      if (isAlarmPlaying) {
        await AlarmService.stopAlarm();
        setIsAlarmPlaying(false);
        Alert.alert('Alarm', 'Alarm stopped');
      } else {
        await AlarmService.startAlarm();
        setIsAlarmPlaying(true);
        // Removed alert popup - alarm starts silently
      }
    } catch (error) {
      Alert.alert('Error', 'Could not play alarm sound');
      console.error('Alarm error:', error);
    }
  };

  const testAlarmSound = async () => {
    try {
      await AlarmService.testAlarm(3000);
      Alert.alert('Test Alarm', 'Playing test alarm sound for 3 seconds');
    } catch (error) {
      Alert.alert('Error', 'Could not play test alarm');
      console.error('Test alarm error:', error);
    }
  };

  const toggleFlashlightDirect = async () => {
    try {
      const result = await FlashlightService.toggle();
      
      if (result.success) {
        setTorch(result.isOn);
      } else if (result.permissionDenied) {
        Alert.alert('Permission Denied', 'Camera permission is required for flashlight');
      } else {
        Alert.alert('Error', result.message);
      }
    } catch (error) {
      console.error('Flashlight toggle error:', error);
      Alert.alert('Error', 'Could not toggle flashlight');
    }
  };

  // Configuration handlers
  const handleSpeedThresholdSave = (newSpeed) => {
    setSpeedThreshold(newSpeed);
    Alert.alert('Success', `Speed threshold updated to ${newSpeed} km/h`);
  };

  const handleAccelerationThresholdSave = (newAcceleration) => {
    setThreshold(newAcceleration);
    AccidentDetectionService.setThreshold(newAcceleration);
    Alert.alert('Success', `Acceleration threshold updated to ${newAcceleration} m/s²`);
  };

  const handleAddContact = (contact) => {
    setEmergencyContacts(prev => [...prev, contact]);
  };

  const handleRemoveContact = (index) => {
    setEmergencyContacts(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <View style={AppStyles.container}>
      <View style={AppStyles.header}>
        <Text style={AppStyles.title}>SafeDrive Alert</Text>
        <TouchableOpacity 
          style={AppStyles.menuButton}
          onPress={() => setShowSideMenu(true)}
        >
          <Text style={AppStyles.menuButtonText}>⚙️</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView 
        style={AppStyles.scrollContainer}
        showsVerticalScrollIndicator={true}
        contentContainerStyle={AppStyles.scrollContent}
      >
      
      <View style={AppStyles.statusContainer}>
        <Text style={AppStyles.status}>
          Status: {isMonitoring ? 'Monitoring' : 'Stopped'}
        </Text>
        
        <Button
          title={isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          onPress={toggleMonitoring}
        />
        
        <Button
          title="Test Emergency Call"
          onPress={openDialer}
          color="#ff4444"
        />
        
        <Button
          title="Test Accident SMS"
          onPress={sendAccidentSMS}
          color="#ff8800"
        />
        
        <Button
          title={isFlashlightOn ? "Turn Flashlight Off" : "Turn Flashlight On"}
          onPress={toggleFlashlight}
          color={isFlashlightOn ? "#ff8800" : "#ffaa00"}
        />
        
        <Button
          title={isAlarmPlaying ? "Stop Alarm" : "Start Alarm"}
          onPress={playAlarmSound}
          color={isAlarmPlaying ? "#ff0000" : "#ff3333"}
        />
        
        <Button
          title="Test Alarm Sound"
          onPress={testAlarmSound}
          color="#ff6600"
        />
        
        <Button
          title={torch ? "Turn Flashlight OFF 🔦" : "Turn Flashlight ON 🔦"}
          onPress={toggleFlashlightDirect}
          color={torch ? "#ffaa00" : "#00aaff"}
        />
      </View>
      {isMonitoring && (
        <View style={AppStyles.dataContainer}>
          <Text style={AppStyles.dataTitle}>Sensor Data:</Text>
          <Text>X: {sensorData.x.toFixed(2)}</Text>
          <Text>Y: {sensorData.y.toFixed(2)}</Text>
          <Text>Z: {sensorData.z.toFixed(2)}</Text>
          <Text>Horizontal Magnitude: {Math.sqrt(sensorData.x*sensorData.x + sensorData.y*sensorData.y).toFixed(2)}</Text>
        </View>
      )}

      {isMonitoring && (
        <View style={AppStyles.speedContainer}>
          <Text style={AppStyles.speedTitle}>Current Speed:</Text>
          <Text style={AppStyles.speedValue}>{currentSpeed.toFixed(1)} km/h</Text>
          {location && (
            <Text style={AppStyles.locationText}>
              Lat: {location.coords.latitude.toFixed(6)}
            </Text>
          )}
          {location && (
            <Text style={AppStyles.locationText}>
              Lng: {location.coords.longitude.toFixed(6)}
            </Text>
          )}
        </View>
      )}

      {isAccidentDetected && (
        <View style={AppStyles.accidentAlert}>
          <Text style={AppStyles.accidentTitle}>⚠️ ACCIDENT DETECTED!</Text>
          <Text style={AppStyles.countdownText}>
            Emergency call in: {countdown} seconds
          </Text>
          <Text style={AppStyles.emergencyText}>
            ⚠️ Emergency services will be called in {countdown} seconds if not cancelled!
          </Text>
          <View style={{ marginVertical: 10 }}>
            <Text style={{ fontSize: 16, fontWeight: 'bold', textAlign: 'center' }}>
              🚨 Alarm: {isAlarmPlaying ? 'PLAYING' : 'OFF'}
            </Text>
            <Text style={{ fontSize: 16, fontWeight: 'bold', textAlign: 'center' }}>
              🔦 Flashlight: {torch ? 'ON' : 'OFF'}
            </Text>
          </View>
          <Button
            title="Cancel Alert"
            onPress={cancelAccident}
            color="#4CAF50"
          />
        </View>
      )}

      <View style={AppStyles.statsContainer}>
        <Text style={AppStyles.statsTitle}>Statistics:</Text>
        <Text>Accidents Detected: {accidentCount}</Text>
        <Text>Acceleration Threshold: {threshold} m/s²</Text>
        <Text>Speed Threshold: {'>'} {speedThreshold} km/h</Text>
        <Text style={currentSpeed > speedThreshold ? AppStyles.speedActive : AppStyles.speedInactive}>
          Speed Status: {currentSpeed > speedThreshold ? 'Active' : 'Inactive'}
        </Text>
        <Text style={AppStyles.flashlightStatus}>
          Flashlight: {isFlashlightOn ? 'ON' : 'OFF'}
        </Text>
        <Text style={AppStyles.alarmStatus}>
          Alarm: {isAlarmPlaying ? 'PLAYING' : 'STOPPED'}
        </Text>
      </View>
      
      </ScrollView>

      {/* Configuration Modals */}
      <SideMenu
        isVisible={showSideMenu}
        onClose={() => setShowSideMenu(false)}
        onSpeedThreshold={() => {
          setShowSideMenu(false);
          setShowSpeedModal(true);
        }}
        onAccelerationThreshold={() => {
          setShowSideMenu(false);
          setShowAccelerationModal(true);
        }}
        onAddContact={() => {
          setShowSideMenu(false);
          setShowContactModal(true);
        }}
      />

      <SpeedThresholdModal
        isVisible={showSpeedModal}
        onClose={() => setShowSpeedModal(false)}
        currentValue={speedThreshold}
        onSave={handleSpeedThresholdSave}
      />

      <AccelerationThresholdModal
        isVisible={showAccelerationModal}
        onClose={() => setShowAccelerationModal(false)}
        currentValue={threshold}
        onSave={handleAccelerationThresholdSave}
      />

      <ContactModal
        isVisible={showContactModal}
        onClose={() => setShowContactModal(false)}
        contacts={emergencyContacts}
        onAddContact={handleAddContact}
        onRemoveContact={handleRemoveContact}
      />

      {/* Hidden CameraView for flashlight control */}
      {torch && (
        <View style={{ position: 'absolute', width: 0, height: 0, opacity: 0 }}>
          <CameraView 
            style={{ width: 1, height: 1 }}
            facing="back"
            enableTorch={true}
          />
        </View>
      )}
    </View>
  );
}
