import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Button, Alert } from 'react-native';
import { Accelerometer } from 'expo-sensors';

export default function App() {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [sensorData, setSensorData] = useState({ x: 0, y: 0, z: 0 });
  const [accidentCount, setAccidentCount] = useState(0);
  const [threshold] = useState(15.0);

  useEffect(() => {
    Accelerometer.setUpdateInterval(200);
    return () => {
      if (isMonitoring) {
        Accelerometer.removeAllListeners();
      }
    };
  }, [isMonitoring]);

  const startMonitoring = () => {
    setIsMonitoring(true);
    Accelerometer.addListener(accelerometerData => {
      setSensorData(accelerometerData);
      detectAccident(accelerometerData);
    });
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
    Accelerometer.removeAllListeners();
  };

  const detectAccident = (data) => {
    const { x, y, z } = data;
    const magnitude = Math.sqrt(x * x + y * y + z * z);
    
    if (magnitude > threshold) {
      setAccidentCount(prev => prev + 1);
      Alert.alert(
        'Accident Detected!',
        `Magnitude: ${magnitude.toFixed(2)} m/s²`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Call Emergency', onPress: () => console.log('Calling emergency...') }
        ]
      );
    }
  };

  const toggleMonitoring = () => {
    if (isMonitoring) {
      stopMonitoring();
    } else {
      startMonitoring();
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>SafeDrive Alert</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.status}>
          Status: {isMonitoring ? 'Monitoring' : 'Stopped'}
        </Text>
        
        <Button
          title={isMonitoring ? 'Stop Monitoring' : 'Start Monitoring'}
          onPress={toggleMonitoring}
        />
      </View>

      <View style={styles.dataContainer}>
        <Text style={styles.dataTitle}>Sensor Data:</Text>
        <Text>X: {sensorData.x.toFixed(2)}</Text>
        <Text>Y: {sensorData.y.toFixed(2)}</Text>
        <Text>Z: {sensorData.z.toFixed(2)}</Text>
        <Text>Magnitude: {Math.sqrt(sensorData.x*sensorData.x + sensorData.y*sensorData.y + sensorData.z*sensorData.z).toFixed(2)}</Text>
      </View>

      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Statistics:</Text>
        <Text>Accidents Detected: {accidentCount}</Text>
        <Text>Threshold: {threshold} m/s²</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  statusContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    elevation: 2,
  },
  status: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 10,
    color: '#666',
  },
  dataContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    elevation: 2,
  },
  dataTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  statsContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    elevation: 2,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
});