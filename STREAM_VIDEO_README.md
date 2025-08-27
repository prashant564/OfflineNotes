# Stream.io Video Calling Implementation

This project has been updated to include basic video calling functionality using Stream.io's React Native SDK, following the official tutorial at [https://getstream.io/video/sdk/react-native/tutorial/video-calling/](https://getstream.io/video/sdk/react-native/tutorial/video-calling/).

## Implementation Summary

The implementation follows the exact steps from the Stream.io tutorial:

### Step 1: Dependencies ✅
All required dependencies are already installed:
- `@stream-io/video-react-native-sdk`
- `@stream-io/react-native-webrtc`
- `react-native-incall-manager`
- `react-native-svg`
- `@react-native-community/netinfo`
- `@notifee/react-native`

### Step 2: Permissions ✅
Required permissions have been added to both platforms:

**Android (`android/app/src/main/AndroidManifest.xml`):**
- Camera and microphone features
- Camera, microphone, network state permissions
- minSdkVersion set to 24

**iOS (`ios/ToDoListApp/Info.plist`):**
- Camera usage description
- Microphone usage description

### Step 3: Configuration ✅
Created `src/config/streamConfig.ts` with:
- API key placeholder
- User configuration
- Token placeholder
- Default call ID

### Step 4: Core Components ✅
**HomeScreen (`src/screens/HomeScreen.tsx`):**
- Input field for call ID
- Create Call button
- Join Call button
- Navigation to call screen

**CallScreen (`src/screens/CallScreen.tsx`):**
- Stream.io video calling interface
- Basic call controls
- Navigation back to home

**App.tsx:**
- StreamVideo provider setup
- Navigation between screens
- StreamVideoClient initialization

### Step 5: Setup Complete ✅
- iOS pods installed
- TypeScript compilation successful
- Basic video calling structure ready

## Next Steps

To make the video calling functional, you need to:

1. **Get Stream.io Credentials:**
   - Sign up at [getstream.io](https://getstream.io)
   - Create a new app
   - Get your API key
   - Generate user tokens

2. **Update Configuration:**
   - Replace `'your-api-key-here'` in `src/config/streamConfig.ts`
   - Replace `'your-user-token-here'` with actual user token
   - Update user information as needed

3. **Test the App:**
   - Run on physical device (recommended for video/audio)
   - Create or join calls using the interface

## Features Implemented

- ✅ Basic video calling UI
- ✅ Call creation and joining
- ✅ Stream.io SDK integration
- ✅ Platform permissions
- ✅ TypeScript support
- ✅ iOS and Android compatibility

## Notes

- The app now focuses solely on video calling functionality
- Previous todo list and audio calling features have been replaced
- Uses Stream.io's default call UI components
- Follows Stream.io best practices for React Native

## Troubleshooting

If you encounter issues:
1. Ensure all dependencies are properly installed
2. Check that Stream.io credentials are correctly configured
3. Verify permissions are granted on the device
4. Test on physical device rather than emulator for best results

For more information, refer to the [Stream.io React Native documentation](https://getstream.io/video/sdk/react-native/).

