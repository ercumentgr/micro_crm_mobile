import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, TextInput, Button, Appbar, useTheme, Card } from 'react-native-paper';
import { useRouter } from 'expo-router';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function AppointmentForm() {
  const router = useRouter();
  const theme = useTheme();

  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [note, setNote] = useState('');

  const scheduleAppointment = async () => {
    // Schedule a local notification (Mocked timing for demo)
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Yaklaşan Randevunuz Var!",
        body: `15 dakika sonra ${note || 'bir müşteri ile'} randevunuz var.`,
        data: { data: 'goes here' },
      },
      trigger: {
        seconds: 2, // 2 seconds from now just to demonstrate
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      },
    });

    // Save to Firestore later
    router.back();
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: theme.colors.primaryContainer }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Yeni Randevu" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.formContainer}>
        <Card style={styles.card}>
          <Card.Title title="Randevu Detayları" />
          <Card.Content>
            <TextInput
              label="Tarih (GG/AA/YYYY)"
              value={date}
              onChangeText={setDate}
              mode="outlined"
              style={styles.input}
              placeholder="Örn: 24/11/2026"
            />
            <TextInput
              label="Saat (SS:DD)"
              value={time}
              onChangeText={setTime}
              mode="outlined"
              style={styles.input}
              placeholder="Örn: 14:30"
            />
            <TextInput
              label="Randevu Notu / Konusu"
              value={note}
              onChangeText={setNote}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
            />
          </Card.Content>
        </Card>

        <Button 
          mode="contained" 
          icon="calendar-clock" 
          onPress={scheduleAppointment} 
          style={styles.saveBtn}
          contentStyle={{ paddingVertical: 6 }}
        >
          Randevu Oluştur
        </Button>
        <Text style={styles.helperText}>
          Kaydedildiğinde cihazınıza test amaçlı 2 saniye sonra bildirim gönderilecektir.
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  formContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: '#fff',
  },
  input: {
    marginBottom: 16,
    backgroundColor: '#fff',
  },
  saveBtn: {
    marginTop: 24,
  },
  helperText: {
    marginTop: 16,
    textAlign: 'center',
    color: '#666',
    fontSize: 12,
  }
});
