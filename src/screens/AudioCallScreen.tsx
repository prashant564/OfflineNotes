import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useAudioCall } from '../hooks/useAudioCall';
import { StreamUser, streamService } from '../services/streamService';
import IncomingCallScreen from '../components/call/IncomingCallScreen';
import ActiveCallScreen from '../components/call/ActiveCallScreen';

const AudioCallScreen: React.FC = () => {
  // Available users for testing
  const availableUsers = useMemo<StreamUser[]>(
    () => [
      { id: 'user1', name: 'User 1' },
      { id: 'user2', name: 'User 2' },
    ],
    [],
  );

  const [selectedUserIndex, setSelectedUserIndex] = useState(0);
  const [user, setUser] = useState<StreamUser>(availableUsers[0]);
  const [targetUserId, setTargetUserId] = useState('user2');

  // Update target user when current user changes
  useEffect(() => {
    // Set target to the other user
    const otherUser = availableUsers.find(u => u.id !== user.id);
    if (otherUser) {
      setTargetUserId(otherUser.id);
    }
  }, [user, availableUsers]);
  const [isInitialized, setIsInitialized] = useState(false);

  const {
    callState,
    currentCall,
    initializeClient,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
  } = useAudioCall();

  // Handle user selection change
  const handleUserChange = (userIndex: number) => {
    setSelectedUserIndex(userIndex);
    const newUser = availableUsers[userIndex];
    setUser(newUser);
    setIsInitialized(false); // Reset initialization state

    // Reinitialize client with new user
    const initClient = async () => {
      try {
        await initializeClient(newUser);
        setIsInitialized(true);
      } catch (error) {
        Alert.alert('Error', 'Failed to initialize Stream client');
      }
    };

    initClient();
  };

  // Initialize Stream client on component mount
  useEffect(() => {
    const initClient = async () => {
      try {
        await initializeClient(user);
        setIsInitialized(true);
      } catch (error) {
        Alert.alert('Error', 'Failed to initialize Stream client');
      }
    };

    initClient();
  }, [user, initializeClient]);

  // Handle starting a call
  const handleStartCall = async () => {
    if (!targetUserId.trim()) {
      Alert.alert('Error', 'Please enter a target user ID');
      return;
    }

    try {
      await startCall([targetUserId], 'audio');
    } catch (error) {
      Alert.alert('Error', 'Failed to start call');
    }
  };

  // Show incoming call screen
  if (callState.isRinging) {
    return (
      <IncomingCallScreen
        callId={callState.callId!}
        participants={callState.participants}
        onAccept={() => acceptCall(currentCall!)}
        onReject={() => rejectCall(currentCall!)}
      />
    );
  }

  // Show active call screen
  if (callState.isInCall) {
    return (
      <ActiveCallScreen
        callId={callState.callId!}
        participants={callState.participants}
        onEndCall={endCall}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        bounces={true}
      >
        <Text style={styles.title}>Audio Calling Demo</Text>

        {!isInitialized ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>
              Initializing Stream client...
            </Text>
          </View>
        ) : (
          <>
            {/* User Selection */}
            <View style={styles.userSelectionContainer}>
              <Text style={styles.sectionTitle}>
                🎭 Select Your User Identity
              </Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={selectedUserIndex}
                  onValueChange={handleUserChange}
                  style={styles.picker}
                >
                  {availableUsers.map((userOption, index) => (
                    <Picker.Item
                      key={userOption.id}
                      label={`${userOption.name} (${userOption.id})`}
                      value={index}
                    />
                  ))}
                </Picker>
              </View>
              <Text style={styles.currentUserText}>
                Currently logged in as:{' '}
                <Text style={styles.userHighlight}>{user.name}</Text>
              </Text>
              <Text style={styles.switchingNote}>
                💡 Switch between users to test different scenarios
              </Text>
            </View>

            {/* Call Controls */}
            <View style={styles.callControlsContainer}>
              <Text style={styles.sectionTitle}>📞 Make a Call</Text>

              <View style={styles.userInfo}>
                <Text style={styles.userLabel}>Current User:</Text>
                <Text style={styles.userText}>
                  {user.name} ({user.id})
                </Text>
              </View>

              <View style={styles.inputContainer}>
                <Text style={styles.label}>Target User ID:</Text>
                <TextInput
                  style={styles.input}
                  value={targetUserId}
                  onChangeText={setTargetUserId}
                  placeholder="Enter user ID to call"
                  placeholderTextColor="#999"
                />
              </View>

              <TouchableOpacity
                style={styles.callButton}
                onPress={handleStartCall}
                disabled={callState.isConnecting}
              >
                <Text style={styles.callButtonText}>
                  {callState.isConnecting
                    ? 'Connecting...'
                    : 'Start Audio Call'}
                </Text>
              </TouchableOpacity>

              {/* Simple audio control - just toggle microphone */}
              <TouchableOpacity
                style={[
                  styles.callButton,
                  { backgroundColor: '#28a745', marginTop: 10 },
                ]}
                onPress={async () => {
                  try {
                    const isEnabled = await streamService.toggleMicrophone();
                    console.log('Microphone toggled to:', isEnabled);
                  } catch (error) {
                    console.error('Failed to toggle microphone:', error);
                  }
                }}
              >
                <Text style={styles.callButtonText}>🎤 Toggle Microphone</Text>
              </TouchableOpacity>

              <View style={styles.infoContainer}>
                <Text style={styles.infoTitle}>🧪 How to test:</Text>
                <Text style={styles.infoText}>
                  1. Open this app on two devices/simulators{'\n'}
                  2. Use the dropdown above to switch between users{'\n'}
                  3. Start a call from one device to the other{'\n'}
                  4. Accept the call on the receiving device{'\n'}
                  5. Use the toggle microphone button to control audio{'\n'}
                  6. Test voice communication between devices
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40, // Extra padding at bottom for better scrolling
    flexGrow: 1, // Allow content to grow and fill available space
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 40,
    color: '#333',
  },
  userSelectionContainer: {
    marginBottom: 30,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
    textAlign: 'center',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: '#fff',
  },
  picker: {
    height: 50,
    color: '#333',
  },
  currentUserText: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    marginBottom: 8,
  },
  switchingNote: {
    fontSize: 12,
    textAlign: 'center',
    color: '#999',
    fontStyle: 'italic',
  },
  userHighlight: {
    fontWeight: '600',
    color: '#007AFF',
  },
  callControlsContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  userInfo: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  userLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  userText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: '#333',
  },
  callButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  callButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  infoContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default AudioCallScreen;
