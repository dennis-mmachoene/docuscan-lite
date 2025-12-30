import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Image,
  Alert,
  ScrollView,
  TextInput,
  Dimensions,
} from 'react-native';
import { Button } from '../components/Button';
import { applyEnhancements } from '../utils/imageProcessor';
import { saveImage, loadDocuments, saveDocuments } from '../utils/storage';
import { generatePDF, sharePDF } from '../utils/pdfGenerator';
import { ScannedDocument, ScannedImage } from '../types';
import * as Sharing from 'expo-sharing';

interface ImagePreviewScreenProps {
  navigation: any;
  route: {
    params: {
      imageUri: string;
      documentId?: string;
    };
  };
}

export const ImagePreviewScreen: React.FC<ImagePreviewScreenProps> = ({
  navigation,
  route,
}) => {
  const { imageUri, documentId } = route.params;
  const [enhancedUri, setEnhancedUri] = useState<string>(imageUri);
  const [isProcessing, setIsProcessing] = useState(false);
  const [documentName, setDocumentName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);

  useEffect(() => {
    enhanceImage();
    generateDefaultName();
  }, []);

  const generateDefaultName = () => {
    const date = new Date();
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    setDocumentName(`Scan ${formattedDate}`);
  };

  const enhanceImage = async () => {
    try {
      setIsProcessing(true);
      const enhanced = await applyEnhancements(imageUri);
      setEnhancedUri(enhanced);
    } catch (error) {
      console.error('Error enhancing image:', error);
      Alert.alert('Error', 'Failed to enhance image');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSave = async () => {
    if (!documentName.trim()) {
      Alert.alert('Error', 'Please enter a document name');
      return;
    }

    try {
      setIsProcessing(true);

      const imageId = `img_${Date.now()}`;
      const savedUri = await saveImage(enhancedUri, imageId);

      const scannedImage: ScannedImage = {
        id: imageId,
        uri: savedUri,
        timestamp: Date.now(),
        width: 0,
        height: 0,
      };

      const documents = await loadDocuments();

      if (documentId) {
        const existingDoc = documents.find((d) => d.id === documentId);
        if (existingDoc) {
          existingDoc.images.push(scannedImage);
          existingDoc.updatedAt = Date.now();
          await saveDocuments(documents);
        }
      } else {
        const newDocument: ScannedDocument = {
          id: `doc_${Date.now()}`,
          name: documentName.trim(),
          images: [scannedImage],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        documents.push(newDocument);
        await saveDocuments(documents);
      }

      Alert.alert('Success', 'Document saved successfully', [
        {
          text: 'OK',
          onPress: () => navigation.navigate('Home'),
        },
      ]);
    } catch (error) {
      console.error('Error saving document:', error);
      Alert.alert('Error', 'Failed to save document');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetake = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Preview</Text>
        </View>

        <View style={styles.imageContainer}>
          <Image
            source={{ uri: enhancedUri }}
            style={styles.image}
            resizeMode="contain"
          />
        </View>

        {showNameInput ? (
          <View style={styles.nameInputContainer}>
            <Text style={styles.label}>Document Name</Text>
            <TextInput
              style={styles.input}
              value={documentName}
              onChangeText={setDocumentName}
              placeholder="Enter document name"
              autoFocus
            />
          </View>
        ) : (
          <View style={styles.nameDisplayContainer}>
            <Text style={styles.nameLabel}>Save as:</Text>
            <Text
              style={styles.nameDisplay}
              onPress={() => setShowNameInput(true)}
            >
              {documentName}
            </Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <Button
            title="Save Document"
            onPress={handleSave}
            variant="primary"
            loading={isProcessing}
            style={styles.button}
          />
          <Button
            title="Retake"
            onPress={handleRetake}
            variant="secondary"
            disabled={isProcessing}
            style={styles.button}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollContent: {
    padding: 24,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
  },
  imageContainer: {
    width: '100%',
    height: width * 1.4,
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  nameInputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  nameDisplayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    padding: 12,
    backgroundColor: '#FFF',
    borderRadius: 8,
  },
  nameLabel: {
    fontSize: 14,
    color: '#666',
    marginRight: 8,
  },
  nameDisplay: {
    flex: 1,
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '500',
  },
  buttonContainer: {
    gap: 12,
  },
  button: {
    width: '100%',
  },
});