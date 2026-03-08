import { initializeApp, getApps, getApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDTaJnMwhuszMZIFQpe8boO93PJvDdMnuI",
  authDomain: "microcrm-mobile.firebaseapp.com",
  projectId: "microcrm-mobile",
  storageBucket: "microcrm-mobile.firebasestorage.app",
  messagingSenderId: "892340405170",
  appId: "1:892340405170:web:88802cfb3c1f8b489adaab",
  measurementId: "G-065TFTJCK9"
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage)
});
export const db = getFirestore(app);
export default app;
