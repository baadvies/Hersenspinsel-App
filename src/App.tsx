import React, {useState, useEffect} from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  View,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeScreen from './screens/HomeScreen';
import SettingsScreen from './screens/SettingsScreen';

const App = () => {
  const [currentScreen, setCurrentScreen] = useState<'home' | 'settings'>('home');
  const [emailAddress, setEmailAddress] = useState<string>('');

  useEffect(() => {
    loadEmailAddress();
  }, []);

  const loadEmailAddress = async () => {
    try {
      const storedEmail = await AsyncStorage.getItem('emailAddress');
      if (storedEmail) {
        setEmailAddress(storedEmail);
      }
    } catch (error) {
      console.error('Fout bij laden e-mailadres:', error);
    }
  };

  const saveEmailAddress = async (email: string) => {
    try {
      await AsyncStorage.setItem('emailAddress', email);
      setEmailAddress(email);
      Alert.alert('Opgeslagen', 'Je e-mailadres is opgeslagen.');
    } catch (error) {
      console.error('Fout bij opslaan e-mailadres:', error);
      Alert.alert('Fout', 'Kon e-mailadres niet opslaan.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1a1a2e" />
      <View style={styles.content}>
        {currentScreen === 'home' ? (
          <HomeScreen
            emailAddress={emailAddress}
            onOpenSettings={() => setCurrentScreen('settings')}
          />
        ) : (
          <SettingsScreen
            emailAddress={emailAddress}
            onSaveEmail={saveEmailAddress}
            onBack={() => setCurrentScreen('home')}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  content: {
    flex: 1,
  },
});

export default App;
