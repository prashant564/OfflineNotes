import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import TodoScreen from './TodoScreen';
import AudioCallScreen from './AudioCallScreen';

const MainScreen: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<'todo' | 'audio'>('todo');

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />

      <View style={styles.header}>
        <Text style={styles.title}>ToDo & Audio Calling App</Text>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, currentScreen === 'todo' && styles.activeTab]}
            onPress={() => setCurrentScreen('todo')}
          >
            <Text
              style={[
                styles.tabText,
                currentScreen === 'todo' && styles.activeTabText,
              ]}
            >
              Todo List
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, currentScreen === 'audio' && styles.activeTab]}
            onPress={() => setCurrentScreen('audio')}
          >
            <Text
              style={[
                styles.tabText,
                currentScreen === 'audio' && styles.activeTabText,
              ]}
            >
              Audio Calling
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        {currentScreen === 'todo' ? <TodoScreen /> : <AudioCallScreen />}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1f3f4',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  activeTabText: {
    color: '#007AFF',
  },
  content: {
    flex: 1,
  },
});

export default MainScreen;
