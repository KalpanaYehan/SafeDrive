import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { SideMenuStyles } from '../../styles';

const SideMenu = ({ isVisible, onClose, onSpeedThreshold, onAccelerationThreshold, onAddContact }) => {
  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={SideMenuStyles.overlay}>
        <View style={SideMenuStyles.menuContainer}>
          <View style={SideMenuStyles.header}>
            <Text style={SideMenuStyles.headerTitle}>Configuration</Text>
            <TouchableOpacity onPress={onClose} style={SideMenuStyles.closeButton}>
              <Text style={SideMenuStyles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <View style={SideMenuStyles.menuItems}>
            <TouchableOpacity style={SideMenuStyles.menuItem} onPress={onSpeedThreshold}>
              <Text style={SideMenuStyles.menuItemIcon}>🚗</Text>
              <Text style={SideMenuStyles.menuItemText}>Speed Threshold</Text>
              <Text style={SideMenuStyles.menuItemSubtext}>Configure minimum speed for detection</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={SideMenuStyles.menuItem} onPress={onAccelerationThreshold}>
              <Text style={SideMenuStyles.menuItemIcon}>⚡</Text>
              <Text style={SideMenuStyles.menuItemText}>Acceleration Threshold</Text>
              <Text style={SideMenuStyles.menuItemSubtext}>Configure impact sensitivity</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={SideMenuStyles.menuItem} onPress={onAddContact}>
              <Text style={SideMenuStyles.menuItemIcon}>📞</Text>
              <Text style={SideMenuStyles.menuItemText}>Emergency Contacts</Text>
              <Text style={SideMenuStyles.menuItemSubtext}>Add/Manage emergency numbers</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default SideMenu;
