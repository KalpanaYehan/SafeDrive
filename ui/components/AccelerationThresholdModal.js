import React, { useState } from 'react';
import { View, Text, Modal, TextInput, TouchableOpacity, Alert } from 'react-native';
import { AccelerationModalStyles } from '../../styles';

const AccelerationThresholdModal = ({ isVisible, onClose, currentValue, onSave }) => {
  const [acceleration, setAcceleration] = useState(currentValue.toString());

  const handleSave = () => {
    const accelValue = parseFloat(acceleration);
    if (isNaN(accelValue) || accelValue <= 0) {
      Alert.alert('Invalid Input', 'Please enter a valid acceleration value (greater than 0)');
      return;
    }
    onSave(accelValue);
    onClose();
  };

  return (
    <Modal
      visible={isVisible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={AccelerationModalStyles.overlay}>
        <View style={AccelerationModalStyles.modalContainer}>
          <Text style={AccelerationModalStyles.title}>Acceleration Threshold Configuration</Text>
          <Text style={AccelerationModalStyles.description}>
            Set the acceleration threshold (m/s²) for accident detection.
            Higher values = less sensitive, Lower values = more sensitive.
          </Text>
          
          <View style={AccelerationModalStyles.inputContainer}>
            <Text style={AccelerationModalStyles.label}>Acceleration Threshold (m/s²):</Text>
            <TextInput
              style={AccelerationModalStyles.input}
              value={acceleration}
              onChangeText={setAcceleration}
              keyboardType="numeric"
              placeholder="Enter acceleration threshold"
            />
          </View>
          
          <View style={AccelerationModalStyles.presetContainer}>
            <Text style={AccelerationModalStyles.presetLabel}>Sensitivity Presets:</Text>
            <View style={AccelerationModalStyles.presetButtons}>
              <TouchableOpacity 
                style={AccelerationModalStyles.presetButton} 
                onPress={() => setAcceleration('0.2')}
              >
                <Text style={AccelerationModalStyles.presetText}>Very Sensitive (0.2)</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={AccelerationModalStyles.presetButton} 
                onPress={() => setAcceleration('0.5')}
              >
                <Text style={AccelerationModalStyles.presetText}>Sensitive (0.5)</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={AccelerationModalStyles.presetButton} 
                onPress={() => setAcceleration('1.0')}
              >
                <Text style={AccelerationModalStyles.presetText}>Normal (1.0)</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={AccelerationModalStyles.presetButton} 
                onPress={() => setAcceleration('2.0')}
              >
                <Text style={AccelerationModalStyles.presetText}>Less Sensitive (2.0)</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={AccelerationModalStyles.infoContainer}>
            <Text style={AccelerationModalStyles.infoTitle}>💡 Tips:</Text>
            <Text style={AccelerationModalStyles.infoText}>
              • Lower values detect smaller impacts (more false alarms)
            </Text>
            <Text style={AccelerationModalStyles.infoText}>
              • Higher values only detect major impacts (may miss minor accidents)
            </Text>
            <Text style={AccelerationModalStyles.infoText}>
              • Recommended: 0.5-1.0 for most vehicles
            </Text>
          </View>
          
          <View style={AccelerationModalStyles.buttonContainer}>
            <TouchableOpacity style={AccelerationModalStyles.cancelButton} onPress={onClose}>
              <Text style={AccelerationModalStyles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={AccelerationModalStyles.saveButton} onPress={handleSave}>
              <Text style={AccelerationModalStyles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default AccelerationThresholdModal;
