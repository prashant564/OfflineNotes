import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useAudioCall } from '../../hooks/useAudioCall';

interface ActiveCallScreenProps {
  callId: string;
  participants: string[];
  onEndCall: () => void;
}

const ActiveCallScreen: React.FC<ActiveCallScreenProps> = ({
  callId,
  participants,
  onEndCall,
}) => {
  const [callDuration, setCallDuration] = useState(0);
  const { toggleMicrophone } = useAudioCall();

  // Timer for call duration
  useEffect(() => {
    const interval = setInterval(() => {
      setCallDuration(prev => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs
      .toString()
      .padStart(2, '0')}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" />

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Audio Call</Text>
          <Text style={styles.duration}>{formatDuration(callDuration)}</Text>
        </View>

        <View style={styles.callInfo}>
          <Text style={styles.callId}>Call ID: {callId}</Text>
          <Text style={styles.participantsLabel}>Participants:</Text>
          {participants.map((participant, index) => (
            <Text key={index} style={styles.participant}>
              {participant}
            </Text>
          ))}
        </View>

        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={styles.controlButton}
            onPress={toggleMicrophone}
          >
            <Text style={styles.controlButtonText}>🎤</Text>
            <Text style={styles.controlButtonLabel}>Mic</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.endCallButton} onPress={onEndCall}>
          <Text style={styles.endCallButtonText}>End Call</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  duration: {
    fontSize: 24,
    color: '#4CAF50',
    fontWeight: '600',
  },
  callInfo: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  callId: {
    fontSize: 16,
    color: '#ccc',
    marginBottom: 20,
  },
  participantsLabel: {
    fontSize: 18,
    color: '#ccc',
    marginBottom: 15,
  },
  participant: {
    fontSize: 20,
    color: '#fff',
    fontWeight: '600',
    marginBottom: 8,
  },
  controlsContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  controlButton: {
    alignItems: 'center',
    padding: 20,
  },
  controlButtonText: {
    fontSize: 40,
    marginBottom: 5,
  },
  controlButtonLabel: {
    fontSize: 14,
    color: '#ccc',
  },
  endCallButton: {
    backgroundColor: '#F44336',
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 30,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#F44336',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  endCallButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default ActiveCallScreen;
