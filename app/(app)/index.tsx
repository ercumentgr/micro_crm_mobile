import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Text, Card, Avatar, FAB, useTheme, Chip, Searchbar, IconButton } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../src/store/slices/authSlice';
import { RootState } from '../../src/store';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Swipeable } from 'react-native-gesture-handler';
import { db } from '../../src/config/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';

interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: 'Aday' | 'Görüşülüyor' | 'Kapandı';
}

export default function AppIndex() {
  const dispatch = useDispatch();
  const theme = useTheme();
  const router = useRouter();
  const user = useSelector((state: RootState) => state.auth.user);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [fabOpen, setFabOpen] = useState(false);

  useEffect(() => {
    if (!user?.workspaceId) return;

    const q = query(
      collection(db, 'customers'), 
      where('workspaceId', '==', user.workspaceId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: Customer[] = [];
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() } as Customer);
      });
      setCustomers(data);
    });

    return () => unsubscribe();
  }, [user?.workspaceId]);

  const getStatusColor = (status: Customer['status']) => {
    switch(status) {
      case 'Aday': return '#2196F3';
      case 'Görüşülüyor': return '#FF9800';
      case 'Kapandı': return '#4CAF50';
      default: return theme.colors.primary;
    }
  };

  const getStatusIcon = (status: Customer['status']) => {
    switch(status) {
      case 'Aday': return 'account-clock-outline';
      case 'Görüşülüyor': return 'handshake-outline';
      case 'Kapandı': return 'check-decagram';
      default: return 'account';
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (c.company && c.company.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const updateCustomerStatus = async (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Aday' ? 'Görüşülüyor' : (currentStatus === 'Görüşülüyor' ? 'Kapandı' : 'Aday');
    try {
      await updateDoc(doc(db, 'customers', id), { status: nextStatus });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const renderRightActions = (id: string, currentStatus: string) => {
    return (
      <TouchableOpacity 
        style={[styles.swipeAction, { backgroundColor: getStatusColor(currentStatus === 'Aday' ? 'Görüşülüyor' : 'Kapandı') }]}
        onPress={() => updateCustomerStatus(id, currentStatus)}
      >
        <MaterialCommunityIcons name="update" size={24} color="#fff" />
        <Text style={{ color: '#fff', fontSize: 12, marginTop: 4 }}>Aşama Değiştir</Text>
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item }: { item: Customer }) => (
    <Swipeable renderRightActions={() => renderRightActions(item.id, item.status)}>
      <Card 
        style={styles.card} 
        mode="elevated" 
        elevation={2}
        onPress={() => router.push(`/(app)/customer/${item.id}` as any)}
      >
        <Card.Title
          title={item.name}
          subtitle={item.company}
          left={(props) => <Avatar.Icon {...props} icon="account" style={[{ backgroundColor: theme.colors.primaryContainer }]} color={theme.colors.primary} />}
          right={(props) => (
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingRight: 8 }}>
               <Chip 
                  icon={getStatusIcon(item.status)}
                  textStyle={{ fontSize: 11, color: '#fff' }} 
                  style={{ backgroundColor: getStatusColor(item.status) }}
                >
                  {item.status}
               </Chip>
            </View>
          )}
        />
        <Card.Content>
          <View style={styles.contactRow}>
            <MaterialCommunityIcons name="email-outline" size={16} color="#666" style={styles.contactIcon} />
            <Text variant="bodySmall" style={styles.contactText}>{item.email}</Text>
          </View>
          <View style={styles.contactRow}>
            <MaterialCommunityIcons name="phone-outline" size={16} color="#666" style={styles.contactIcon} />
            <Text variant="bodySmall" style={styles.contactText}>{item.phone}</Text>
          </View>
        </Card.Content>
      </Card>
    </Swipeable>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text variant="titleLarge" style={styles.greeting}>Merhaba, {user?.displayName}</Text>
          <Text variant="bodyMedium" style={{ color: '#666' }}>İşler yolunda görünüyor!</Text>
        </View>
        <IconButton icon="logout" onPress={() => dispatch(logout())} />
      </View>

      <View style={styles.statsRow}>
        <Card style={styles.statCard} mode="contained">
            <Card.Content>
              <Text variant="headlineMedium" style={styles.statNumber}>{customers.length}</Text>
              <Text variant="labelMedium" style={styles.statLabel}>Toplam Müşteri</Text>
            </Card.Content>
        </Card>
        <Card style={styles.statCard} mode="contained">
            <Card.Content>
              <Text variant="headlineMedium" style={styles.statNumber}>2</Text>
              <Text variant="labelMedium" style={styles.statLabel}>Bekleyen Randevu</Text>
            </Card.Content>
        </Card>
      </View>

      <Searchbar
        placeholder="Müşteri veya şirket ara..."
        onChangeText={setSearchQuery}
        value={searchQuery}
        style={styles.searchbar}
        elevation={1}
      />

      <FlatList
        data={filteredCustomers}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Adding a dynamic UI capability with FAB acting as standard create or scan card */}
      <FAB.Group
        open={fabOpen}
        visible
        icon={fabOpen ? 'close' : 'plus'}
        actions={[
          {
            icon: 'account-plus',
            label: 'Yeni Müşteri',
            onPress: () => router.push('/(app)/customer/new'),
          },
          {
            icon: 'camera',
            label: 'Kartvizit Tara',
            onPress: () => router.push('/(app)/scan'),
          },
        ]}
        onStateChange={({ open }) => setFabOpen(open)}
        onPress={() => {
          if (fabOpen) {
            // do something if the speed dial is open
          }
        }}
        style={styles.fabGroup}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#ebebeb',
  },
  greeting: {
    fontWeight: 'bold',
    color: '#333',
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#e3f2fd',
  },
  statNumber: {
    fontWeight: 'bold',
    color: '#1565c0',
  },
  statLabel: {
    color: '#1565c0',
    marginTop: 4,
  },
  searchbar: {
    margin: 16,
    backgroundColor: '#fff',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 100,
  },
  card: {
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  swipeAction: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    height: '100%',
    marginBottom: 12,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  contactIcon: {
    marginRight: 6,
  },
  contactText: {
    color: '#666',
  },
  fabGroup: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
});
