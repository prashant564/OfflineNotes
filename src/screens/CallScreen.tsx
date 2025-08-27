import React, { useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  CallContent,
} from '@stream-io/video-react-native-sdk';

const apiKey = 'mmhfdzb5evj2';
const token =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL3Byb250by5nZXRzdHJlYW0uaW8iLCJzdWIiOiJ1c2VyL1NtYWxsX1NsZWVwIiwidXNlcl9pZCI6IlNtYWxsX1NsZWVwIiwidmFsaWRpdHlfaW5fc2Vjb25kcyI6NjA0ODAwLCJpYXQiOjE3NTU5NTc1NTgsImV4cCI6MTc1NjU2MjM1OH0.YPszBqe3C7op8vsqF9ap_AkHKzjjMZEyuRYyNpN12NM';
const userId = 'Small_Sleep';

interface Props {
  goToHomeScreen: () => void;
  callId: string;
}

export const CallScreen = ({ goToHomeScreen, callId }: Props) => {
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

  return (
    <StreamVideo client={client}>
      <StreamCall call={call}>
        <View style={styles.container}>
          <CallContent onHangupCallHandler={goToHomeScreen} />
        </View>
      </StreamCall>
    </StreamVideo>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
