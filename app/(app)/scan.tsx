import React, { useState, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { Camera, CameraView, useCameraPermissions } from 'expo-camera';
import { Button, Text, useTheme } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { GoogleGenAI } from '@google/genai';
import { GEMINI_API_KEY } from '../../src/config/gemini';

const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

export default function ScanCard() {
  const router = useRouter();
  const theme = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!permission) {
    return <View />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center', marginBottom: 16 }}>
          Kartvizit taramak için kamera iznine ihtiyacımız var.
        </Text>
        <Button mode="contained" onPress={requestPermission}>
          İzin Ver
        </Button>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      setIsProcessing(true);
      try {
        const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });
        
        if (!photo || !photo.base64) {
          throw new Error('Fotoğraf alınamadı.');
        }

        const prompt = `Bu bir kartvizit fotoğrafı. Lütfen görseldeki metinleri analiz et ve şu JSON formatında bir çıktı ver: 
        { "name": "Ad Soyad", "company": "Şirket/Ünvan", "email": "e-posta adresi", "phone": "telefon numarası" }.
        Sadece geçerli bir JSON objesi döndür, başka hiçbir metin veya markdown (örn: \`\`\`json) ekleme. Eğer bir bilgi okunmuyorsa boş string "" bırak.`;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [
              prompt,
              {
                inlineData: {
                  data: photo.base64,
                  mimeType: 'image/jpeg'
                }
              }
            ]
        });

        const textResponse = response.text || "{}";
        const cleanedJson = textResponse.replace(/^```json/g, '').replace(/```$/g, '').trim();

        // Pass extracted data to the new customer form
        router.replace({
          pathname: '/(app)/customer/new',
          params: { extractedData: cleanedJson }
        });

      } catch (e: any) {
        console.error(e);
        Alert.alert('Hata', 'Kartvizit analiz edilirken bir hata oluştu: ' + e.message);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef} facing="back">
        <View style={styles.overlay}>
          <View style={styles.frame}>
            <Text style={styles.frameText}>Kartviziti Çerçeveye Hizalayın</Text>
          </View>
        </View>
        
        <View style={styles.bottomBar}>
          {isProcessing ? (
            <ActivityIndicator size="large" color={theme.colors.primary} />
          ) : (
            <Button 
              mode="contained" 
              icon="camera-iris" 
              onPress={takePicture}
              style={styles.captureButton}
              contentStyle={{ padding: 8 }}
            >
              Fotoğraf Çek ve Tara
            </Button>
          )}
          <Button mode="text" textColor="#fff" onPress={() => router.back()} style={{ marginTop: 8 }}>
            İptal
          </Button>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    width: '85%',
    height: 250,
    borderWidth: 2,
    borderColor: '#fff',
    backgroundColor: 'transparent',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frameText: {
    color: '#fff',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  bottomBar: {
    backgroundColor: '#000',
    padding: 24,
    paddingBottom: 40,
    alignItems: 'center',
  },
  captureButton: {
    borderRadius: 30,
    width: '100%',
  }
});
