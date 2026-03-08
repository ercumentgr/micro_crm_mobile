import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { TextInput, Button, Appbar, useTheme } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSelector } from 'react-redux';
import { RootState } from '../../../src/store';
import { db } from '../../../src/config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function NewCustomer() {
  const router = useRouter();
  const theme = useTheme();
  const { extractedData } = useLocalSearchParams();
  const workspaceId = useSelector((state: RootState) => state.auth.user?.workspaceId);

  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (extractedData) {
      try {
        const parsed = JSON.parse(extractedData as string);
        if (parsed.name) setName(parsed.name);
        if (parsed.company) setCompany(parsed.company);
        if (parsed.email) setEmail(parsed.email);
        if (parsed.phone) setPhone(parsed.phone);
      } catch (e) {
        console.error("AI veri parse hatası:", e);
      }
    }
  }, [extractedData]);

  const handleSave = async () => {
    if (!name) {
      Alert.alert('Hata', 'Müşteri adı zorunludur.');
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'customers'), {
        name,
        company,
        email,
        phone,
        status: 'Aday',
        workspaceId: workspaceId || 'default',
        createdAt: serverTimestamp()
      });
      router.back();
    } catch (error: any) {
      Alert.alert('Kayıt Hatası', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: theme.colors.primaryContainer }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Yeni Müşteri Ekle" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.formContainer}>
        <TextInput
          label="Ad Soyad"
          value={name}
          onChangeText={setName}
          mode="outlined"
          style={styles.input}
        />
        <TextInput
          label="Şirket / Ünvan"
          value={company}
          onChangeText={setCompany}
          mode="outlined"
          style={styles.input}
        />
        <TextInput
          label="E-posta"
          value={email}
          onChangeText={setEmail}
          mode="outlined"
          keyboardType="email-address"
          autoCapitalize="none"
          style={styles.input}
        />
        <TextInput
          label="Telefon Numarası"
          value={phone}
          onChangeText={setPhone}
          mode="outlined"
          keyboardType="phone-pad"
          style={styles.input}
        />

        <Button 
          mode="contained" 
          icon="content-save" 
          onPress={handleSave} 
          style={styles.saveBtn}
          contentStyle={{ paddingVertical: 6 }}
          loading={loading}
          disabled={loading}
        >
          Müşteriyi Kaydet
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  formContainer: {
    padding: 20,
  },
  input: {
    marginBottom: 16,
  },
  saveBtn: {
    marginTop: 24,
  }
});
