// Stream.io Configuration
// Replace these values with your actual Stream.io credentials
export const STREAM_CONFIG = {
  API_KEY: 'xknryfxrsvvn',
  API_SECRET:
    'y9bxhjyd5htrduz3gb4pcqj7y5ug6jcwr2vnvsdzfw4q87xhsjnpqx5kdtrme3k2',

  // Optional: Custom server URL if you're using a custom Stream.io server
  // SERVER_URL: 'https://your-custom-stream-server.com',

  // Call settings
  DEFAULT_CALL_TYPE: 'audio_room' as const,
  CALL_TIMEOUT: 30000, // 30 seconds

  // User settings
  DEFAULT_USERS: [
    { id: 'user1', name: 'User 1' },
    { id: 'user2', name: 'User 2' },
    { id: 'user3', name: 'User 3' },
  ],
};

// Helper function to validate configuration
export const validateStreamConfig = (): boolean => {
  if (
    !STREAM_CONFIG.API_KEY ||
    STREAM_CONFIG.API_KEY === 'YOUR_STREAM_API_KEY'
  ) {
    console.error('❌ Stream.io API Key not configured!');
    console.error(
      'Please update src/config/streamConfig.ts with your actual API key',
    );
    return false;
  }

  if (
    !STREAM_CONFIG.API_SECRET ||
    STREAM_CONFIG.API_SECRET === 'YOUR_STREAM_API_SECRET'
  ) {
    console.error('❌ Stream.io API Secret not configured!');
    console.error(
      'Please update src/config/streamConfig.ts with your actual API secret',
    );
    return false;
  }

  console.log('✅ Stream.io configuration validated successfully');
  return true;
};
