import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import {
  StreamVideo,
  StreamVideoClient,
} from '@stream-io/video-react-native-sdk';

const apiKey = 'mmhfdzb5evj2';
const token =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL3Byb250by5nZXRzdHJlYW0uaW8iLCJzdWIiOiJ1c2VyL1NtYWxsX1NsZWVwIiwidXNlcl9pZCI6IlNtYWxsX1NsZWVwIiwidmFsaWRpdHlfaW5fc2Vjb25kcyI6NjA0ODAwLCJpYXQiOjE3NTU5NTc1NTgsImV4cCI6MTc1NjU2MjM1OH0.YPszBqe3C7op8vsqF9ap_AkHKzjjMZEyuRYyNpN12NM';
const userId = 'Small_Sleep';

interface Props {
  goToCallScreen: () => void;
}

export const HomeScreen = ({ goToCallScreen }: Props) => {
  const [callId, setCallId] = useState('');

  const user = {
    id: userId,
    name: 'Oliver',
    image: 'https://getstream.io/random_svg/?id=oliver&name=Oliver',
  };

  const client = useMemo(
    () =>
      new StreamVideoClient({
        apiKey,
        user,
        token,
      }),
    [],
  );

  const call = client.call('default', callId);

  const joinCall = async () => {
    if (!callId) return;
    await call.join();
    goToCallScreen();
  };

  return (
    <StreamVideo client={client}>
      <View style={styles.container}>
        <Text style={styles.title}>Join a call</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter Call ID"
          value={callId}
          onChangeText={setCallId}
        />
        <TouchableOpacity style={styles.button} onPress={joinCall}>
          <Text style={styles.buttonText}>Join Call</Text>
        </TouchableOpacity>
      </View>
    </StreamVideo>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
