import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text, TextInput, Button, Appbar, Avatar, useTheme, Card, Chip } from 'react-native-paper';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function CustomerDetail() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const theme = useTheme();

  // Mock data fetching based on ID
  const customer = {
    id: id as string,
    name: id === '1' ? 'Ahmet Yılmaz' : 'Ziyaretçi Müşteri',
    company: id === '1' ? 'Tech A.Ş.' : 'Örnek Firma',
    email: id === '1' ? 'ahmet@tech.com' : 'info@firma.com',
    phone: id === '1' ? '0555 555 5555' : '---',
    status: id === '1' ? 'Aday' : 'Görüşülüyor',
  };

  const [note, setNote] = React.useState('');

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Aday': return '#2196F3';
      case 'Görüşülüyor': return '#FF9800';
      case 'Kapandı': return '#4CAF50';
      default: return theme.colors.primary;
    }
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={{ backgroundColor: theme.colors.primaryContainer }}>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Müşteri Detayı" />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.profileSection}>
          <Avatar.Icon size={80} icon="account" />
          <Text variant="headlineSmall" style={styles.name}>{customer.name}</Text>
          <Text variant="titleMedium" style={styles.company}>{customer.company}</Text>
          
          <Chip style={[styles.statusChip, { backgroundColor: getStatusColor(customer.status) }]}>
            <Text style={{ color: '#fff', fontSize: 13, fontWeight: 'bold' }}>{customer.status}</Text>
          </Chip>
        </View>

        <Card style={styles.card}>
          <Card.Title title="İletişim Bilgileri" left={(p) => <MaterialCommunityIcons name="card-account-phone-outline" size={24} color={theme.colors.primary} />} />
          <Card.Content>
            <View style={styles.infoRow}>
              <Text style={styles.label}>E-posta</Text>
              <Text>{customer.email}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Telefon</Text>
              <Text>{customer.phone}</Text>
            </View>
          </Card.Content>
        </Card>

        <Card style={[styles.card, { marginTop: 16 }]}>
          <Card.Title title="Yeni Etkileşim" left={(p) => <MaterialCommunityIcons name="comment-plus-outline" size={24} color={theme.colors.primary} />} />
          <Card.Content>
            <TextInput
              mode="outlined"
              label="Görüşme Notu"
              value={note}
              onChangeText={setNote}
              multiline
              numberOfLines={4}
              style={{ backgroundColor: '#fff' }}
            />
            <View style={styles.actionRow}>
              <Button icon="phone" mode="outlined" onPress={() => console.log('Arama eklendi')} style={styles.actionBtn}>Arama</Button>
              <Button icon="content-save" mode="contained" onPress={() => console.log('Not eklendi')} style={styles.actionBtn}>Not Ekle</Button>
            </View>
            <Button 
              icon="calendar-plus" 
              mode="contained-tonal" 
              onPress={() => router.push('/(app)/appointment')} 
              style={{ marginTop: 12 }}
            >
              Randevu Ekle
            </Button>
          </Card.Content>
        </Card>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scroll: {
    padding: 16,
  },
  profileSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  name: {
    marginTop: 12,
    fontWeight: 'bold',
  },
  company: {
    color: '#666',
  },
  statusChip: {
    marginTop: 8,
    borderRadius: 16,
  },
  card: {
    backgroundColor: '#fff',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#ebebeb',
  },
  label: {
    color: '#666',
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  actionBtn: {
    flex: 1,
    marginHorizontal: 4,
  }
});
