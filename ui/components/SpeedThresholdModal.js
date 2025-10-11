import React, { useState } from 'react';
import { View, Text, Modal, TextInput, TouchableOpacity, Alert } from 'react-native';
import { ModalStyles } from '../../styles';

const SpeedThresholdModal = ({ isVisible, onClose, currentValue, onSave }) => {
  const [speed, setSpeed] = useState(currentValue.toString());

  const handleSave = () => {
    const speedValue = parseFloat(speed);
    if (isNaN(speedValue) || speedValue < 0) {
      Alert.alert('Invalid Input', 'Please enter a valid speed value (0 or greater)');
      return;
    }
    onSave(speedValue);
    onClose();
  };

  return (
    <Modal
      visible={isVisible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={ModalStyles.overlay}>
        <View style={ModalStyles.modalContainer}>
          <Text style={ModalStyles.title}>Speed Threshold Configuration</Text>
          <Text style={ModalStyles.description}>
            Set the minimum speed (km/h) required for accident detection.
            Only detect accidents when vehicle is moving above this speed.
          </Text>
          
          <View style={ModalStyles.inputContainer}>
            <Text style={ModalStyles.label}>Minimum Speed (km/h):</Text>
            <TextInput
              style={ModalStyles.input}
              value={speed}
              onChangeText={setSpeed}
              keyboardType="numeric"
              placeholder="Enter speed threshold"
            />
          </View>
          
          <View style={ModalStyles.presetContainer}>
            <Text style={ModalStyles.presetLabel}>Quick Presets:</Text>
            <View style={ModalStyles.presetButtons}>
              <TouchableOpacity 
                style={ModalStyles.presetButton} 
                onPress={() => setSpeed('0.1')}
              >
                <Text style={ModalStyles.presetText}>Any Speed (0.1)</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={ModalStyles.presetButton} 
                onPress={() => setSpeed('20')}
              >
                <Text style={ModalStyles.presetText}>Highway (20)</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={ModalStyles.presetButton} 
                onPress={() => setSpeed('50')}
              >
                <Text style={ModalStyles.presetText}>Fast (50)</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={ModalStyles.buttonContainer}>
            <TouchableOpacity style={ModalStyles.cancelButton} onPress={onClose}>
              <Text style={ModalStyles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={ModalStyles.saveButton} onPress={handleSave}>
              <Text style={ModalStyles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default SpeedThresholdModal;
