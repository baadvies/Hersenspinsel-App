import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import Voice, {
  SpeechResultsEvent,
  SpeechErrorEvent,
} from '@react-native-voice/voice';

interface HomeScreenProps {
  emailAddress: string;
  onOpenSettings: () => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({emailAddress, onOpenSettings}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcription, setTranscription] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechError = onSpeechError;

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  const onSpeechStart = () => {
    console.log('Spraakherkenning gestart');
  };

  const onSpeechEnd = () => {
    console.log('Spraakherkenning gestopt');
    setIsRecording(false);
  };

  const onSpeechResults = (event: SpeechResultsEvent) => {
    if (event.value && event.value.length > 0) {
      setTranscription(event.value[0]);
    }
  };

  const onSpeechError = (event: SpeechErrorEvent) => {
    console.error('Spraakherkenning fout:', event.error);
    setIsRecording(false);
    Alert.alert(
      'Fout',
      'Er ging iets mis met de spraakherkenning. Probeer het opnieuw.',
    );
  };

  const requestMicrophonePermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: 'Microfoon Toestemming',
            message:
              'Hersenspinsel heeft toegang tot je microfoon nodig om je gedachten op te nemen.',
            buttonNeutral: 'Later vragen',
            buttonNegative: 'Annuleren',
            buttonPositive: 'OK',
          },
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.error('Fout bij vragen toestemming:', err);
        return false;
      }
    }
    return true;
  };

  const startRecording = async () => {
    if (!emailAddress) {
      Alert.alert(
        'E-mailadres ontbreekt',
        'Stel eerst je e-mailadres in via de instellingen.',
        [
          {text: 'Annuleren', style: 'cancel'},
          {text: 'Instellingen', onPress: onOpenSettings},
        ],
      );
      return;
    }

    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) {
      Alert.alert(
        'Toestemming nodig',
        'Geef toestemming voor de microfoon om hersenspinsels op te nemen.',
      );
      return;
    }

    try {
      setTranscription('');
      setIsRecording(true);
      await Voice.start('nl-NL'); // Nederlandse spraakherkenning
    } catch (error) {
      console.error('Fout bij starten opname:', error);
      setIsRecording(false);
      Alert.alert('Fout', 'Kon de opname niet starten.');
    }
  };

  const stopRecording = async () => {
    try {
      await Voice.stop();
      setIsRecording(false);
    } catch (error) {
      console.error('Fout bij stoppen opname:', error);
    }
  };

  const sendEmail = async () => {
    if (!transcription.trim()) {
      Alert.alert('Geen tekst', 'Er is geen hersenspinsel om te verzenden.');
      return;
    }

    setIsProcessing(true);

    const subject = encodeURIComponent('Hersenspinsel: To-Do');
    const body = encodeURIComponent(
      `${transcription}\n\n---\nVerzonden vanuit de Hersenspinsel App`,
    );
    const mailtoUrl = `mailto:${emailAddress}?subject=${subject}&body=${body}`;

    try {
      const supported = await Linking.canOpenURL(mailtoUrl);
      if (supported) {
        await Linking.openURL(mailtoUrl);
        // Reset na verzenden
        setTranscription('');
        Alert.alert('Verzonden!', 'Je hersenspinsel is naar je e-mail gestuurd.');
      } else {
        Alert.alert(
          'Geen e-mail app',
          'Er is geen e-mail app beschikbaar op dit apparaat.',
        );
      }
    } catch (error) {
      console.error('Fout bij verzenden e-mail:', error);
      Alert.alert('Fout', 'Kon de e-mail niet verzenden.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRecordButton = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Hersenspinsel</Text>
        <TouchableOpacity onPress={onOpenSettings} style={styles.settingsButton}>
          <Text style={styles.settingsIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Instructies */}
      <View style={styles.instructions}>
        <Text style={styles.instructionText}>
          {isRecording
            ? 'Spreek je hersenspinsel in...'
            : 'Druk op de knop om een hersenspinsel in te spreken'}
        </Text>
      </View>

      {/* Transcriptie weergave */}
      {transcription ? (
        <View style={styles.transcriptionContainer}>
          <Text style={styles.transcriptionLabel}>Je hersenspinsel:</Text>
          <Text style={styles.transcriptionText}>{transcription}</Text>
        </View>
      ) : null}

      {/* Opnameknop */}
      <View style={styles.recordButtonContainer}>
        <TouchableOpacity
          style={[
            styles.recordButton,
            isRecording && styles.recordButtonActive,
          ]}
          onPress={handleRecordButton}
          disabled={isProcessing}>
          <View
            style={[
              styles.recordButtonInner,
              isRecording && styles.recordButtonInnerActive,
            ]}>
            {isRecording ? (
              <View style={styles.stopIcon} />
            ) : (
              <Text style={styles.micIcon}>🎤</Text>
            )}
          </View>
        </TouchableOpacity>
        <Text style={styles.recordButtonLabel}>
          {isRecording ? 'Tik om te stoppen' : 'Tik om op te nemen'}
        </Text>
      </View>

      {/* Verzendknop */}
      {transcription && !isRecording ? (
        <TouchableOpacity
          style={styles.sendButton}
          onPress={sendEmail}
          disabled={isProcessing}>
          {isProcessing ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Text style={styles.sendIcon}>✉️</Text>
              <Text style={styles.sendButtonText}>Verzend naar e-mail</Text>
            </>
          )}
        </TouchableOpacity>
      ) : null}

      {/* E-mail indicatie */}
      <View style={styles.emailIndicator}>
        <Text style={styles.emailIndicatorText}>
          {emailAddress
            ? `Verzenden naar: ${emailAddress}`
            : 'Stel je e-mailadres in via ⚙️'}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#eaeaea',
  },
  settingsButton: {
    padding: 10,
  },
  settingsIcon: {
    fontSize: 24,
  },
  instructions: {
    alignItems: 'center',
    marginBottom: 30,
  },
  instructionText: {
    fontSize: 16,
    color: '#b8b8b8',
    textAlign: 'center',
  },
  transcriptionContainer: {
    backgroundColor: '#16213e',
    borderRadius: 15,
    padding: 20,
    marginBottom: 30,
  },
  transcriptionLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 10,
  },
  transcriptionText: {
    fontSize: 18,
    color: '#eaeaea',
    lineHeight: 26,
  },
  recordButtonContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  recordButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#0f3460',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    shadowColor: '#e94560',
    shadowOffset: {width: 0, height: 0},
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  recordButtonActive: {
    backgroundColor: '#e94560',
  },
  recordButtonInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#16213e',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordButtonInnerActive: {
    backgroundColor: '#c73e54',
  },
  micIcon: {
    fontSize: 40,
  },
  stopIcon: {
    width: 30,
    height: 30,
    backgroundColor: '#fff',
    borderRadius: 5,
  },
  recordButtonLabel: {
    fontSize: 14,
    color: '#888',
  },
  sendButton: {
    backgroundColor: '#e94560',
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  sendIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  emailIndicator: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  emailIndicatorText: {
    fontSize: 12,
    color: '#666',
  },
});

export default HomeScreen;
