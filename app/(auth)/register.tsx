import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { TextInput, Button, Text, Title } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { useDispatch } from 'react-redux';
import { setUser } from '../../src/store/slices/authSlice';
import { auth, db } from '../../src/config/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const dispatch = useDispatch();

  const handleRegister = async () => {
    if (!name || !email || !password || !workspaceName) {
      Alert.alert('Hata', 'Lütfen tüm alanları doldurun.');
      return;
    }

    setLoading(true);
    try {
      // 1. Create User in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Update Auth Profile
      await updateProfile(user, { displayName: name });

      // 3. Create Workspace in Firestore
      const workspaceRef = await addDoc(collection(db, 'workspaces'), {
        name: workspaceName,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        planType: 'free'
      });

      // 4. Create User Profile in Firestore mapping to Workspace
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        name: name,
        workspaceId: workspaceRef.id,
        createdAt: serverTimestamp()
      });

      // 5. Update Redux State
      dispatch(setUser({ 
        uid: user.uid, 
        email: user.email, 
        displayName: name, 
        workspaceId: workspaceRef.id 
      }));

    } catch (error: any) {
      Alert.alert('Kayıt Hatası', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.formContainer}>
        <Title style={styles.title}>Kayıt Ol</Title>
        <Text style={styles.subtitle}>Micro CRM dünyasına katılın</Text>
        
        <TextInput
          label="Ad Soyad"
          value={name}
          onChangeText={setName}
          mode="outlined"
          style={styles.input}
        />

        <TextInput
          label="Çalışma Alanı (Workspace) Adı"
          value={workspaceName}
          onChangeText={setWorkspaceName}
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
          label="Şifre"
          value={password}
          onChangeText={setPassword}
          mode="outlined"
          secureTextEntry
          style={styles.input}
        />
        
        <Button 
          mode="contained" 
          onPress={handleRegister} 
          style={styles.button}
          loading={loading}
          disabled={loading}
        >
          Hesap Oluştur
        </Button>
        
        <Button 
          mode="text" 
          onPress={() => router.back()} 
          style={styles.link}
          disabled={loading}
        >
          Zaten hesabınız var mı? Giriş Yap
        </Button>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  formContainer: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    textAlign: 'center',
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
    paddingVertical: 6,
  },
  link: {
    marginTop: 16,
  }
});
