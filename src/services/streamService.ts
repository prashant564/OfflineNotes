import { Call, StreamVideoClient } from '@stream-io/video-react-native-sdk';
import { STREAM_CONFIG } from '../config/streamConfig';
import CryptoJS from 'crypto-js';

export interface StreamUser {
  id: string;
  name: string;
  image?: string;
}

class StreamService {
  private client: StreamVideoClient | null = null;
  private currentCall: Call | null = null;
  private currentUser: StreamUser | null = null;
  private detectedCallIds: Set<string> = new Set(); // Track already detected calls
  private lastCallCheckTime: number = 0; // Track when we last checked for calls

  // Test network connectivity
  private async testNetworkConnectivity(): Promise<boolean> {
    try {
      console.log('Testing network connectivity...');
      const response = await fetch('https://www.google.com', {
        method: 'HEAD',
      });
      console.log(
        'Network connectivity test:',
        response.status === 200 ? 'SUCCESS' : 'FAILED',
      );
      return response.status === 200;
    } catch (error) {
      console.log(
        'Network connectivity test FAILED:',
        (error as Error).message,
      );
      return false;
    }
  }

  // Initialize Stream.io client
  async initializeClient(user: StreamUser): Promise<StreamVideoClient> {
    try {
      // Test network connectivity first
      const hasNetwork = await this.testNetworkConnectivity();
      if (!hasNetwork) {
        console.warn(
          '⚠️ Network connectivity issues detected. Stream.io connection may fail.',
        );
      }

      // Validate user data
      if (!user || !user.id || !user.name) {
        throw new Error('Invalid user data provided');
      }

      // Validate Stream configuration
      if (!STREAM_CONFIG.API_KEY || !STREAM_CONFIG.API_SECRET) {
        throw new Error('Stream.io configuration is missing API key or secret');
      }

      // Check if we already have a client for this user
      if (this.client) {
        console.log('Client already exists, cleaning up previous client...');
        await this.cleanup();
        // Add a small delay to ensure cleanup is complete
        await new Promise<void>(resolve => setTimeout(() => resolve(), 1000));
      }

      // Store current user and set initialization time
      this.currentUser = user;
      this.lastCallCheckTime = Date.now();
      console.log(
        '🕐 User initialized at:',
        new Date(this.lastCallCheckTime).toISOString(),
      );

      // Generate proper JWT token for Stream.io
      const token = this.generateUserToken(user.id);

      console.log('Initializing Stream client with:', {
        apiKey: STREAM_CONFIG.API_KEY,
        userId: user.id,
        userName: user.name,
        hasToken: !!token,
        tokenLength: token.length,
        tokenPreview: token.substring(0, 50) + '...',
      });

      this.client = new StreamVideoClient({
        apiKey: STREAM_CONFIG.API_KEY,
        user: {
          id: user.id,
          name: user.name,
          image: user.image,
        },
        token,
      });

      console.log('Stream client created, connecting user...');
      await this.client.connectUser(
        {
          id: user.id,
          name: user.name,
          image: user.image,
        },
        token,
      );
      console.log('Stream client connected successfully');

      // Set up event listeners for incoming calls
      this.setupEventListeners();
      console.log('Stream client ready for calls');

      return this.client;
    } catch (error) {
      console.error('Failed to initialize Stream client:', error);
      this.client = null;
      throw error;
    }
  }

  // Generate proper JWT token for Stream.io using crypto-js
  private generateUserToken(userId: string): string {
    try {
      if (!STREAM_CONFIG.API_SECRET) {
        throw new Error('Stream.io API secret is not configured.');
      }

      // JWT Header
      const header = {
        alg: 'HS256',
        typ: 'JWT',
      };

      // JWT Payload
      const timestamp = Math.floor(Date.now() / 1000);
      const payload = {
        user_id: userId,
        exp: timestamp + 3600, // Token expires in 1 hour
        iat: timestamp,
      };

      // Create JWT token manually
      const encodedHeader = this.base64UrlEncode(
        CryptoJS.enc.Base64.stringify(
          CryptoJS.enc.Utf8.parse(JSON.stringify(header)),
        ),
      );
      const encodedPayload = this.base64UrlEncode(
        CryptoJS.enc.Base64.stringify(
          CryptoJS.enc.Utf8.parse(JSON.stringify(payload)),
        ),
      );
      const unsignedToken = `${encodedHeader}.${encodedPayload}`;

      // Sign the token with HMAC SHA256
      const signature = CryptoJS.HmacSHA256(
        unsignedToken,
        STREAM_CONFIG.API_SECRET,
      );
      const encodedSignature = this.base64UrlEncode(
        signature.toString(CryptoJS.enc.Base64),
      );

      const jwt = `${unsignedToken}.${encodedSignature}`;
      return jwt;
    } catch (error) {
      console.error('Failed to generate JWT token:', error);
      throw new Error('Failed to generate authentication token');
    }
  }

  // Helper method for base64url encoding
  private base64UrlEncode(str: string): string {
    return str.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }

  // Create a new call
  async createCall(
    participants: string[],
    callType: 'audio' | 'video' = 'audio',
  ): Promise<Call> {
    if (!this.client) {
      throw new Error('Stream client not initialized');
    }

    try {
      // Map our call types to Stream.io supported call types
      const streamCallType = callType === 'audio' ? 'audio_room' : 'default';

      console.log(
        `Creating call with type: ${streamCallType} (mapped from: ${callType})`,
      );

      const call = this.client.call(streamCallType, `call_${Date.now()}`, {});

      await call.create({
        data: {
          members: participants.map(id => ({ user_id: id })),
        },
      });

      // Enable microphone automatically for audio calls
      try {
        console.log('🎤 Enabling microphone for audio call...');
        await call.microphone.enable();
        console.log('✅ Microphone enabled automatically');
      } catch (audioError) {
        console.warn(
          '⚠️ Failed to enable microphone automatically:',
          audioError,
        );
        // Continue anyway, user can manually enable
      }

      this.currentCall = call;
      return call;
    } catch (error) {
      console.error('Failed to create call:', error);
      throw error;
    }
  }

  // Join an existing call
  async joinCall(callId: string): Promise<Call> {
    if (!this.client) {
      throw new Error('Stream client not initialized');
    }

    try {
      console.log('📞 Joining existing call:', callId);

      // Use audio_room type for joining calls
      const call = this.client.call('audio_room', callId, {});

      // For joining existing calls, we need to check if we have permission
      // and handle the join process carefully
      try {
        await call.join();
        console.log('📞 Successfully joined call');
      } catch (joinError) {
        console.warn(
          '⚠️ Direct join failed, trying alternative approach:',
          joinError,
        );

        // If direct join fails, try to accept the call first
        try {
          await call.accept();
          console.log('📞 Call accepted as alternative to join');
        } catch (acceptError) {
          console.error('❌ Both join and accept failed:', acceptError);
          throw new Error('Failed to join or accept call');
        }
      }

      this.currentCall = call;
      return call;
    } catch (error) {
      console.error('Failed to join call:', error);
      throw error;
    }
  }

  // Accept incoming call
  async acceptCall(call: Call): Promise<void> {
    try {
      console.log('📞 Accepting call:', call.id);

      // First, we need to ring/notify the call to establish the call state
      // According to Stream.io docs, we must call ring() or notify() before accept()
      const callStatus = (call.state as any).status;
      if (callStatus === 'ringing') {
        console.log('📞 Call is ringing, proceeding to accept...');
      } else {
        console.log(
          '📞 Call not in ringing state, attempting to ring first...',
        );
        try {
          await call.ring();
          console.log('📞 Call ringed successfully');
        } catch (ringError) {
          console.warn('⚠️ Ring failed, trying notify instead:', ringError);
          try {
            await call.notify();
            console.log('📞 Call notified successfully');
          } catch (notifyError) {
            console.error('❌ Both ring and notify failed:', notifyError);
            throw new Error('Failed to establish call state for acceptance');
          }
        }
      }

      // Now accept the call
      await call.accept();
      console.log('📞 Call accepted successfully');

      // Enable microphone automatically for audio calls
      try {
        console.log('🎤 Enabling microphone for audio call...');
        await call.microphone.enable();
        console.log('✅ Microphone enabled automatically');
      } catch (audioError) {
        console.warn(
          '⚠️ Failed to enable microphone automatically:',
          audioError,
        );
        // Continue anyway, user can manually enable
      }

      this.currentCall = call;
    } catch (error) {
      console.error('Failed to accept call:', error);
      throw error;
    }
  }

  // Reject incoming call
  async rejectCall(call: Call): Promise<void> {
    try {
      console.log('📞 Rejecting call:', call.id);

      // Similar to accept, we need to establish call state first
      const callStatus = (call.state as any).status;
      if (callStatus !== 'ringing') {
        console.log(
          '📞 Call not in ringing state, attempting to ring first...',
        );
        try {
          await call.ring();
          console.log('📞 Call ringed successfully for rejection');
        } catch (ringError) {
          console.warn(
            '⚠️ Ring failed for rejection, trying notify instead:',
            ringError,
          );
          try {
            await call.notify();
            console.log('📞 Call notified successfully for rejection');
          } catch (notifyError) {
            console.error(
              '❌ Both ring and notify failed for rejection:',
              notifyError,
            );
            throw new Error('Failed to establish call state for rejection');
          }
        }
      }

      // Now reject the call
      await call.reject();
      console.log('📞 Call rejected successfully');
    } catch (error) {
      console.error('Failed to reject call:', error);
      throw error;
    }
  }

  // End current call
  async endCall(): Promise<void> {
    if (this.currentCall) {
      try {
        console.log('📞 Ending call:', this.currentCall.id);

        // Check if the call is still active before trying to leave
        const callState = this.currentCall.state as any;
        if (
          (callState && callState.status === 'ended') ||
          callState.status === 'left'
        ) {
          console.log('📞 Call already ended/left, just cleaning up state');
        } else {
          console.log('📞 Leaving active call...');
          await this.currentCall.leave();
          console.log('📞 Call left successfully');
        }

        this.currentCall = null;
      } catch (error) {
        console.warn(
          '⚠️ Error during call end (call may already be ended):',
          error,
        );
        // Don't throw error, just clean up state
        this.currentCall = null;
      }
    }
  }

  // Get current call
  getCurrentCall(): Call | null {
    return this.currentCall;
  }

  // Get Stream client
  getClient(): StreamVideoClient | null {
    return this.client;
  }

  async toggleMicrophone(): Promise<boolean> {
    if (this.currentCall) {
      try {
        const isEnabled = this.currentCall.microphone.enabled;
        if (isEnabled) {
          await this.currentCall.microphone.disable();
          return false;
        } else {
          await this.currentCall.microphone.enable();
          return true;
        }
      } catch (error) {
        console.error('❌ Failed to toggle microphone:', error);
        throw error;
      }
    } else {
      console.warn('⚠️ No active call to toggle microphone for');
      return false;
    }
  }

  // Note: Speaker control methods are not available in this SDK version
  // Audio routing is handled automatically by the system

  // Test method to manually join a call (for testing purposes)
  async joinCallById(callId: string): Promise<Call> {
    if (!this.client) {
      throw new Error('Stream client not initialized');
    }

    try {
      console.log(`Attempting to join call: ${callId}`);
      const call = this.client.call('audio_room', callId, {});
      await call.join();
      this.currentCall = call;
      console.log(`Successfully joined call: ${callId}`);
      return call;
    } catch (error) {
      console.error('Failed to join call by ID:', error);
      throw error;
    }
  }

  // Set up proper Stream.io event listeners
  private setupEventListeners(): void {
    if (!this.client) {
      console.warn('Cannot setup event listeners: client not initialized');
      return;
    }

    console.log('Setting up Stream.io event listeners...');

    try {
      // Set up proper Stream.io event listeners for incoming calls
      this.setupIncomingCallDetection();
      console.log('✅ Stream.io event listeners setup completed');
    } catch (error) {
      console.error('Failed to setup event listeners:', error);
    }
  }

  // Set up incoming call detection using Stream.io's built-in mechanisms
  private setupIncomingCallDetection(): void {
    if (!this.client) return;

    console.log('📞 Setting up incoming call detection...');

    // For Stream.io React Native SDK, we need to use a different approach
    // Let's set up a method to check for incoming calls periodically
    this.startIncomingCallPolling();
  }

  // Check for incoming calls periodically
  private startIncomingCallPolling(): void {
    console.log('🔄 Starting incoming call polling...');

    // Set up a periodic check every 5 seconds (reduced frequency)
    this.pollingInterval = setInterval(async () => {
      try {
        await this.checkForIncomingCalls();
      } catch (error) {
        console.error('Error checking for incoming calls:', error);
      }
    }, 5000);
  }

  // Check for incoming calls
  private async checkForIncomingCalls(): Promise<void> {
    if (!this.client) return;

    try {
      // For now, we'll use a simple approach
      // In a real implementation, you would use Stream.io's proper event system
      console.log('🔍 Checking for incoming calls...');

      // Try to get any active calls for this user
      // This is a temporary solution until we implement proper event listeners
      const calls = await this.client.queryCalls();
      console.log('📞 Found calls:', calls);

      // Check if there are any incoming calls
      if (calls && calls.calls && calls.calls.length > 0) {
        console.log('📞 Found active calls:', calls.calls.length);

        // Look for calls that this user should be notified about
        for (const call of calls.calls) {
          console.log('📞 Checking call:', call.id, call.type);

          // If this call has members and includes our user, it might be an incoming call
          if (call.state && call.state.members) {
            const isMember = call.state.members.some(
              (member: any) =>
                member.user && member.user.id === this.currentUser?.id,
            );

            // Check if this user is the creator of the call
            const isCreator =
              call.state.createdBy &&
              (call.state.createdBy as any).user &&
              (call.state.createdBy as any).user.id === this.currentUser?.id;

            // Check if this call was created after the user initialized
            const callCreatedAt = call.state.createdAt
              ? new Date(call.state.createdAt).getTime()
              : 0;
            const isRecentCall = callCreatedAt > this.lastCallCheckTime;

            // Only treat as incoming call if:
            // 1. User is a member but NOT the creator
            // 2. Call was created after user initialized
            // 3. Not already detected
            // 4. Not current call
            if (
              isMember &&
              !isCreator &&
              isRecentCall &&
              !this.currentCall &&
              !this.detectedCallIds.has(call.id)
            ) {
              console.log(
                '📞 Incoming call detected (user is member but not creator, recent call):',
                call.id,
                'created at:',
                new Date(callCreatedAt).toISOString(),
              );

              // Try to establish the call state for this incoming call
              try {
                console.log(
                  '📞 Attempting to establish call state for incoming call...',
                );
                await call.ring();
                console.log('📞 Call state established successfully');
              } catch (ringError) {
                console.warn(
                  '⚠️ Failed to ring call, trying notify instead:',
                  ringError,
                );
                try {
                  await call.notify();
                  console.log('📞 Call notified successfully');
                } catch (notifyError) {
                  console.error(
                    '❌ Failed to establish call state:',
                    notifyError,
                  );
                  // Continue anyway, the user can try to accept/reject manually
                }
              }

              this.currentCall = call;
              this.detectedCallIds.add(call.id); // Mark as detected

              // Notify the UI about the incoming call
              if (this.onIncomingCall) {
                this.onIncomingCall(call);
              }
            } else if (isMember && isCreator) {
              console.log(
                '📞 Call created by current user (ignoring):',
                call.id,
              );
            } else if (isMember && !isRecentCall) {
              console.log(
                '📞 Old call (ignoring):',
                call.id,
                'created at:',
                new Date(callCreatedAt).toISOString(),
              );
            } else if (isMember && this.detectedCallIds.has(call.id)) {
              console.log('📞 Call already detected (ignoring):', call.id);
            } else if (isMember) {
              console.log(
                '📞 User is member but creator info unclear:',
                call.id,
              );
            }
          }
        }
      }
    } catch (error) {
      console.error('Error in incoming call check:', error);
    }
  }

  // Store polling interval
  private pollingInterval?: ReturnType<typeof setInterval>;

  // Callback properties for UI to listen to events
  public onIncomingCall?: (call: Call) => void;
  public onCallEnded?: () => void;
  public onCallAccepted?: (call: Call) => void;
  public onCallRejected?: () => void;

  // Cleanup
  async cleanup(): Promise<void> {
    console.log('🧹 Starting cleanup...');

    // Clear polling interval
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = undefined;
      console.log('🧹 Polling interval cleared');
    }

    if (this.currentCall) {
      console.log('🧹 Ending current call...');
      await this.endCall();
    }

    if (this.client) {
      console.log('🧹 Disconnecting client...');
      try {
        await this.client.disconnectUser();
      } catch (error) {
        console.warn('⚠️ Error during client disconnect:', error);
      }
      this.client = null;
      console.log('🧹 Client disconnected');
    }

    this.currentUser = null;
    this.detectedCallIds.clear(); // Clear detected call tracking
    this.lastCallCheckTime = 0; // Reset timestamp
    console.log('🧹 Cleanup completed');
  }
}

export const streamService = new StreamService();
export default streamService;
