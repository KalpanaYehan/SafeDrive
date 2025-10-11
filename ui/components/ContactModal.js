import React, { useState } from 'react';
import { View, Text, Modal, TextInput, TouchableOpacity, Alert, FlatList } from 'react-native';
import { ContactModalStyles } from '../../styles';

const ContactModal = ({ isVisible, onClose, contacts, onAddContact, onRemoveContact }) => {
  const [newContact, setNewContact] = useState('');
  const [newContactName, setNewContactName] = useState('');

  const handleAddContact = () => {
    if (!newContact.trim()) {
      Alert.alert('Invalid Input', 'Please enter a phone number');
      return;
    }
    
    // Basic phone number validation
    const phoneRegex = /^[\+]?[0-9\s\-\(\)]{10,}$/;
    if (!phoneRegex.test(newContact.replace(/\s/g, ''))) {
      Alert.alert('Invalid Phone Number', 'Please enter a valid phone number');
      return;
    }

    onAddContact({
      name: newContactName.trim() || `Contact ${contacts.length + 1}`,
      number: newContact.trim()
    });
    
    setNewContact('');
    setNewContactName('');
    Alert.alert('Success', 'Emergency contact added successfully!');
  };

  const handleRemoveContact = (index) => {
    Alert.alert(
      'Remove Contact',
      'Are you sure you want to remove this contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => onRemoveContact(index) }
      ]
    );
  };

  const renderContact = ({ item, index }) => (
    <View style={ContactModalStyles.contactItem}>
      <View style={ContactModalStyles.contactInfo}>
        <Text style={ContactModalStyles.contactName}>{item.name}</Text>
        <Text style={ContactModalStyles.contactNumber}>{item.number}</Text>
      </View>
      <TouchableOpacity 
        style={ContactModalStyles.removeButton}
        onPress={() => handleRemoveContact(index)}
      >
        <Text style={ContactModalStyles.removeButtonText}>✕</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <Modal
      visible={isVisible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={ContactModalStyles.overlay}>
        <View style={ContactModalStyles.modalContainer}>
          <Text style={ContactModalStyles.title}>Emergency Contacts</Text>
          <Text style={ContactModalStyles.description}>
            Manage emergency contacts who will be notified in case of an accident.
          </Text>
          
          <View style={ContactModalStyles.addContactContainer}>
            <Text style={ContactModalStyles.sectionTitle}>Add New Contact:</Text>
            <TextInput
              style={ContactModalStyles.input}
              value={newContactName}
              onChangeText={setNewContactName}
              placeholder="Contact Name (Optional)"
            />
            <TextInput
              style={ContactModalStyles.input}
              value={newContact}
              onChangeText={setNewContact}
              placeholder="Phone Number (e.g., 0713044686)"
              keyboardType="phone-pad"
            />
            <TouchableOpacity style={ContactModalStyles.addButton} onPress={handleAddContact}>
              <Text style={ContactModalStyles.addButtonText}>+ Add Contact</Text>
            </TouchableOpacity>
          </View>
          
          <View style={ContactModalStyles.contactsContainer}>
            <Text style={ContactModalStyles.sectionTitle}>Current Contacts ({contacts.length}):</Text>
            {contacts.length === 0 ? (
              <Text style={ContactModalStyles.emptyText}>No emergency contacts added yet.</Text>
            ) : (
              <FlatList
                data={contacts}
                renderItem={renderContact}
                keyExtractor={(item, index) => index.toString()}
                style={ContactModalStyles.contactsList}
              />
            )}
          </View>
          
          <View style={ContactModalStyles.buttonContainer}>
            <TouchableOpacity style={ContactModalStyles.closeButton} onPress={onClose}>
              <Text style={ContactModalStyles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default ContactModal;
