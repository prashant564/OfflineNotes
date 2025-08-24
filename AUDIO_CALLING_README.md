# Audio Calling Implementation with Stream.io

## Overview
This implementation demonstrates a simple 2-person audio calling feature using Stream.io in React Native. The app includes both a todo list and audio calling functionality.

## 🚀 Features Implemented

### 1. **Core Audio Calling**
- User authentication with Stream.io
- Call initiation between two users
- Call acceptance and rejection
- Active call management
- Microphone controls
- Call duration tracking

### 2. **User Interface**
- Main screen with tab navigation
- Call initiation screen
- Incoming call screen
- Active call screen
- Modern, responsive design

### 3. **State Management**
- Custom hook for call management
- Real-time call state updates
- Proper cleanup and resource management

## 📋 Prerequisites

1. **Stream.io Account**: Sign up at [getstream.io](https://getstream.io)
2. **API Credentials**: Get your API key and secret from Stream.io dashboard
3. **React Native Environment**: Ensure your React Native setup is working

## 🔧 Setup Instructions

### Step 1: Install Dependencies
```bash
yarn add @stream-io/video-react-native-sdk @stream-io/react-native-webrtc react-native-svg react-native-incall-manager react-native-permissions
```

### Step 2: Configure Stream.io
1. Open `src/config/streamConfig.ts`
2. Replace placeholder values with your actual credentials:
   ```typescript
   export const STREAM_CONFIG = {
     API_KEY: 'your_actual_api_key_here',
     API_SECRET: 'your_actual_api_secret_here',
     // ... other settings
   };
   ```

### Step 3: Platform-Specific Setup

#### iOS
```bash
cd ios && pod install
```

#### Android
Add permissions to `android/app/src/main/AndroidManifest.xml`:
```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
<uses-permission android:name="android.permission.INTERNET" />
```

### Step 4: Run the App
```bash
# iOS
yarn ios

# Android
yarn android
```

## 🧪 Testing the Audio Calling

### Test Scenario 1: Same Device
1. Open the app
2. Switch to "Audio Calling" tab
3. Change the target user ID to a different value
4. Press "Start Audio Call"
5. You'll see the call initiation process

### Test Scenario 2: Two Devices/Simulators
1. **Device 1**: Set user ID as "user1"
2. **Device 2**: Set user ID as "user2"
3. **Device 1**: Start call to "user2"
4. **Device 2**: Accept the incoming call
5. Both devices should now be in an active call

## 🏗️ Architecture Overview

### File Structure
```
src/
├── components/call/
│   ├── IncomingCallScreen.tsx    # Handles incoming calls
│   └── ActiveCallScreen.tsx      # Active call interface
├── hooks/
│   └── useAudioCall.ts           # Call management logic
├── services/
│   └── streamService.ts          # Stream.io integration
├── screens/
│   ├── AudioCallScreen.tsx       # Main calling interface
│   └── MainScreen.tsx            # Tab navigation
└── config/
    └── streamConfig.ts           # Configuration settings
```

### Key Components

#### 1. **StreamService** (`src/services/streamService.ts`)
- Manages Stream.io client lifecycle
- Handles call creation, joining, and management
- Provides authentication and user management

#### 2. **useAudioCall Hook** (`src/hooks/useAudioCall.ts`)
- Manages call state (ringing, active, connecting)
- Provides call control functions
- Handles Stream.io client initialization

#### 3. **AudioCallScreen** (`src/screens/AudioCallScreen.tsx`)
- Main interface for call initiation
- User input for target user ID
- Call state management

#### 4. **IncomingCallScreen** (`src/components/call/IncomingCallScreen.tsx`)
- Displays incoming call notifications
- Accept/reject call options
- Call information display

#### 5. **ActiveCallScreen** (`src/components/call/ActiveCallScreen.tsx`)
- Active call interface
- Call duration timer
- Microphone controls
- End call functionality

## 🔄 Call Flow

### 1. **Call Initiation**
```
User Input → StreamService.createCall() → Call Object Created → Call State Updated
```

### 2. **Call Acceptance**
```
Incoming Call → IncomingCallScreen → User Accepts → Call State → ActiveCallScreen
```

### 3. **Call Management**
```
Active Call → Microphone Controls → Call Duration → End Call → Cleanup
```

## 🚨 Important Notes

### 1. **Token Generation**
- Current implementation uses demo tokens
- **Production**: Implement proper JWT token generation on your backend
- **Security**: Never expose API secrets in client-side code

### 2. **Permissions**
- Audio recording permissions are required
- Handle permission requests gracefully
- Provide clear user feedback for permission states

### 3. **Error Handling**
- Network connectivity issues
- Stream.io service availability
- User authentication failures
- Call state inconsistencies

## 🚀 Next Steps for Production

### 1. **Backend Integration**
- Implement proper user authentication
- Generate secure JWT tokens
- User management and validation

### 2. **Push Notifications**
- Integrate with FCM/APNS
- Handle background call notifications
- Call state persistence

### 3. **Enhanced Features**
- Video calling support
- Screen sharing
- Call recording
- Group calls

### 4. **Testing & Quality**
- Unit tests for call logic
- Integration tests with Stream.io
- Performance optimization
- Accessibility improvements

## 📚 Resources

- [Stream.io Video Documentation](https://getstream.io/video/docs/)
- [React Native Video SDK](https://getstream.io/video/docs/react-native/)
- [Incoming Calls Guide](https://getstream.io/video/docs/react-native/incoming-calls/ringing/)
- [WebRTC Implementation](https://getstream.io/video/docs/react-native/guides/webrtc/)

## 🆘 Troubleshooting

### Common Issues

1. **"Stream client not initialized"**
   - Check API key configuration
   - Verify network connectivity
   - Check console for authentication errors

2. **Call not connecting**
   - Verify both users are online
   - Check call permissions
   - Ensure proper user IDs

3. **Audio not working**
   - Check microphone permissions
   - Verify device audio settings
   - Test with different devices

### Debug Mode
Enable debug logging by adding to your app:
```typescript
// In streamService.ts
console.log('Call state:', call.state);
console.log('Client status:', this.client?.connectionState);
```

## 🤝 Contributing

This is a learning implementation. Feel free to:
- Improve error handling
- Add more features
- Optimize performance
- Enhance UI/UX

## 📄 License

This implementation is for educational purposes. Stream.io is a commercial service - check their pricing and terms for production use.
