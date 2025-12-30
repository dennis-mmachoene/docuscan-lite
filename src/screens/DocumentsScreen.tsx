import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  FlatList,
  Alert,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ScanItem } from '../components/ScanItem';
import { Button } from '../components/Button';
import { loadDocuments, saveDocuments, deleteDocument, savePDF } from '../utils/storage';
import { generatePDF } from '../utils/pdfGenerator';
import { ScannedDocument } from '../types';
import * as Sharing from 'expo-sharing';

interface DocumentsScreenProps {
  navigation: any;
}

export const DocumentsScreen: React.FC<DocumentsScreenProps> = ({ navigation }) => {
  const [documents, setDocuments] = useState<ScannedDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<ScannedDocument | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchDocuments();
    }, [])
  );

  const fetchDocuments = async () => {
    try {
      const docs = await loadDocuments();
      setDocuments(docs.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error('Error loading documents:', error);
      Alert.alert('Error', 'Failed to load documents');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchDocuments();
  };

  const handleDeleteDocument = (document: ScannedDocument) => {
    Alert.alert(
      'Delete Document',
      `Are you sure you want to delete "${document.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteDocument(document);
              const updatedDocs = documents.filter((d) => d.id !== document.id);
              await saveDocuments(updatedDocs);
              setDocuments(updatedDocs);
            } catch (error) {
              console.error('Error deleting document:', error);
              Alert.alert('Error', 'Failed to delete document');
            }
          },
        },
      ]
    );
  };

  const handleDocumentPress = (document: ScannedDocument) => {
    setSelectedDocument(document);
  };

  const handleGeneratePDF = async (document: ScannedDocument) => {
    try {
      Alert.alert('Generating PDF', 'Please wait...');
      
      const pdfUri = await generatePDF(document.images, document.name);
      const savedPdfUri = await savePDF(pdfUri, document.id);
      
      document.pdfUri = savedPdfUri;
      document.updatedAt = Date.now();
      
      const updatedDocs = documents.map((d) =>
        d.id === document.id ? document : d
      );
      await saveDocuments(updatedDocs);
      setDocuments(updatedDocs);
      
      Alert.alert(
        'PDF Generated',
        'Would you like to share the PDF?',
        [
          { text: 'Later', style: 'cancel' },
          {
            text: 'Share',
            onPress: () => handleSharePDF(savedPdfUri),
          },
        ]
      );
    } catch (error) {
      console.error('Error generating PDF:', error);
      Alert.alert('Error', 'Failed to generate PDF');
    }
  };

  const handleSharePDF = async (pdfUri: string) => {
    try {
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(pdfUri, {
          mimeType: 'application/pdf',
          dialogTitle: 'Share PDF',
        });
      } else {
        Alert.alert('Error', 'Sharing is not available on this device');
      }
    } catch (error) {
      console.error('Error sharing PDF:', error);
      Alert.alert('Error', 'Failed to share PDF');
    }
  };

  const renderDocument = ({ item }: { item: ScannedDocument }) => (
    <ScanItem
      document={item}
      onPress={() => handleDocumentPress(item)}
      onDelete={() => handleDeleteDocument(item)}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyStateIcon}>📄</Text>
      <Text style={styles.emptyStateTitle}>No Documents</Text>
      <Text style={styles.emptyStateText}>
        Scan your first document to get started
      </Text>
      <Button
        title="Scan Document"
        onPress={() => navigation.navigate('Camera')}
        variant="primary"
        style={styles.emptyStateButton}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.title}>My Documents</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.closeButton}>✕</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={documents}
        renderItem={renderDocument}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />
        }
      />

      {selectedDocument && (
        <View style={styles.modal}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedDocument.name}</Text>
            <Text style={styles.modalSubtitle}>
              {selectedDocument.images.length} page
              {selectedDocument.images.length !== 1 ? 's' : ''}
            </Text>

            <View style={styles.modalButtons}>
              <Button
                title="Generate PDF"
                onPress={() => {
                  setSelectedDocument(null);
                  handleGeneratePDF(selectedDocument);
                }}
                variant="primary"
                style={styles.modalButton}
              />
              {selectedDocument.pdfUri && (
                <Button
                  title="Share PDF"
                  onPress={() => {
                    setSelectedDocument(null);
                    handleSharePDF(selectedDocument.pdfUri!);
                  }}
                  variant="secondary"
                  style={styles.modalButton}
                />
              )}
              <Button
                title="Cancel"
                onPress={() => setSelectedDocument(null)}
                variant="secondary"
                style={styles.modalButton}
              />
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  closeButton: {
    fontSize: 28,
    color: '#666',
    fontWeight: '300',
  },
  listContent: {
    padding: 24,
    flexGrow: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  emptyStateButton: {
    minWidth: 200,
  },
  modal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 8,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
  },
  modalButtons: {
    gap: 12,
  },
  modalButton: {
    width: '100%',
  },
});