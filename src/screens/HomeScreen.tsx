import React, { useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { Button } from '../components/Button';
import { initializeStorage } from '../utils/storage';
import { requestCameraPermission } from '../utils/permissions';

interface HomeScreenProps {
  navigation: any;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  useEffect(() => {
    initializeStorage().catch((error) => {
      console.error('Failed to initialize storage:', error);
    });
  }, []);

  const handleScanDocument = async () => {
    const hasPermission = await requestCameraPermission();
    if (hasPermission) {
      navigation.navigate('Camera');
    }
  };

  const handleViewDocuments = () => {
    navigation.navigate('Documents');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>DocuScan Lite</Text>
          <Text style={styles.subtitle}>
            Scan, enhance, and convert documents to PDF
          </Text>
        </View>

        <View style={styles.iconContainer}>
          <View style={styles.icon}>
            <Text style={styles.iconText}>📄</Text>
          </View>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            title="Scan Document"
            onPress={handleScanDocument}
            variant="primary"
            style={styles.button}
          />
          <Button
            title="View Documents"
            onPress={handleViewDocuments}
            variant="secondary"
            style={styles.button}
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Offline document scanning
          </Text>
          <Text style={styles.footerText}>
            No cloud storage required
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  icon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#E8F4FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 60,
  },
  buttonContainer: {
    gap: 16,
  },
  button: {
    width: '100%',
  },
  footer: {
    alignItems: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
});