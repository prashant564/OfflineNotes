import { useState, useEffect, useCallback } from 'react';
import { Call } from '@stream-io/video-react-native-sdk';
import streamService, { StreamUser } from '../services/streamService';

export interface CallState {
  isInCall: boolean;
  isRinging: boolean;
  isConnecting: boolean;
  callId: string | null;
  participants: string[];
  callType: 'audio' | 'video';
}

export const useAudioCall = () => {
  const [callState, setCallState] = useState<CallState>({
    isInCall: false,
    isRinging: false,
    isConnecting: false,
    callId: null,
    participants: [],
    callType: 'audio',
  });

  const [currentCall, setCurrentCall] = useState<Call | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize Stream client
  const initializeClient = useCallback(async (user: StreamUser) => {
    try {
      const client = await streamService.initializeClient(user);
      setIsInitialized(true);

      // Set up callbacks for incoming calls
      streamService.onIncomingCall = (call: Call) => {
        console.log('📞 Incoming call received in hook:', call);
        setCurrentCall(call);
        setCallState({
          isInCall: false,
          isRinging: true,
          isConnecting: false,
          callId: call.id,
          participants: call.state?.members?.map((m: any) => m.user.id) || [],
          callType: 'audio',
        });
      };

      streamService.onCallEnded = () => {
        console.log('📞 Call ended in hook');
        setCurrentCall(null);
        setCallState({
          isInCall: false,
          isRinging: false,
          isConnecting: false,
          callId: null,
          participants: [],
          callType: 'audio',
        });
      };

      console.log('✅ Stream client initialized successfully');
      return client;
    } catch (error) {
      console.error('Failed to initialize client:', error);
      throw error;
    }
  }, []);

  // Start a new call
  const startCall = useCallback(
    async (participants: string[], callType: 'audio' | 'video' = 'audio') => {
      try {
        setCallState(prev => ({ ...prev, isConnecting: true }));

        const call = await streamService.createCall(participants, callType);
        setCurrentCall(call);

        setCallState({
          isInCall: true,
          isRinging: false,
          isConnecting: false,
          callId: call.id,
          participants,
          callType,
        });

        return call;
      } catch (error) {
        setCallState(prev => ({ ...prev, isConnecting: false }));
        console.error('Failed to start call:', error);
        throw error;
      }
    },
    [],
  );

  // Accept incoming call
  const acceptCall = useCallback(async (call: Call) => {
    try {
      await streamService.acceptCall(call);
      setCurrentCall(call);

      setCallState({
        isInCall: true,
        isRinging: false,
        isConnecting: false,
        callId: call.id,
        participants: call.state.members.map(m => m.user.id),
        callType: 'audio', // Default to audio for now
      });
    } catch (error) {
      console.error('Failed to accept call:', error);
      throw error;
    }
  }, []);

  // Reject incoming call
  const rejectCall = useCallback(async (call: Call) => {
    try {
      await streamService.rejectCall(call);
      setCallState(prev => ({ ...prev, isRinging: false }));
    } catch (error) {
      console.error('Failed to reject call:', error);
      throw error;
    }
  }, []);

  // End current call
  const endCall = useCallback(async () => {
    try {
      await streamService.endCall();
      setCurrentCall(null);
      setCallState({
        isInCall: false,
        isRinging: false,
        isConnecting: false,
        callId: null,
        participants: [],
        callType: 'audio',
      });
    } catch (error) {
      console.error('Failed to end call:', error);
      throw error;
    }
  }, []);

  // Handle incoming call
  const handleIncomingCall = useCallback((call: Call) => {
    setCallState({
      isInCall: false,
      isRinging: true,
      isConnecting: false,
      callId: call.id,
      participants: call.state.members.map(m => m.user.id),
      callType: 'audio', // Default to audio for now
    });
  }, []);

  // Toggle microphone
  const toggleMicrophone = useCallback(async () => {
    if (currentCall) {
      try {
        const isEnabled = currentCall.microphone.enabled;
        if (isEnabled) {
          await currentCall.microphone.disable();
        } else {
          await currentCall.microphone.enable();
        }
      } catch (error) {
        console.error('Failed to toggle microphone:', error);
      }
    }
  }, [currentCall]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      streamService.cleanup();
    };
  }, []);

  return {
    callState,
    currentCall,
    isInitialized,
    initializeClient,
    startCall,
    acceptCall,
    rejectCall,
    endCall,
    handleIncomingCall,
    toggleMicrophone,
  };
};
