import * as FileSystem from 'expo-file-system';
import { ScannedDocument, ScannedImage } from '../types';

const DOCUMENTS_DIR = `${FileSystem.documentDirectory}scanned_documents/`;
const IMAGES_DIR = `${FileSystem.documentDirectory}scanned_images/`;
const PDFS_DIR = `${FileSystem.documentDirectory}scanned_pdfs/`;
const METADATA_FILE = `${FileSystem.documentDirectory}documents_metadata.json`;

export const initializeStorage = async (): Promise<void> => {
  const dirs = [DOCUMENTS_DIR, IMAGES_DIR, PDFS_DIR];
  
  for (const dir of dirs) {
    const dirInfo = await FileSystem.getInfoAsync(dir);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    }
  }
};

export const saveImage = async (uri: string, imageId: string): Promise<string> => {
  const fileName = `${imageId}.jpg`;
  const destPath = `${IMAGES_DIR}${fileName}`;
  
  await FileSystem.copyAsync({
    from: uri,
    to: destPath,
  });
  
  return destPath;
};

export const savePDF = async (uri: string, documentId: string): Promise<string> => {
  const fileName = `${documentId}.pdf`;
  const destPath = `${PDFS_DIR}${fileName}`;
  
  await FileSystem.copyAsync({
    from: uri,
    to: destPath,
  });
  
  return destPath;
};

export const loadDocuments = async (): Promise<ScannedDocument[]> => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(METADATA_FILE);
    
    if (!fileInfo.exists) {
      return [];
    }
    
    const content = await FileSystem.readAsStringAsync(METADATA_FILE);
    return JSON.parse(content);
  } catch (error) {
    console.error('Error loading documents:', error);
    return [];
  }
};

export const saveDocuments = async (documents: ScannedDocument[]): Promise<void> => {
  try {
    await FileSystem.writeAsStringAsync(
      METADATA_FILE,
      JSON.stringify(documents, null, 2)
    );
  } catch (error) {
    console.error('Error saving documents:', error);
    throw error;
  }
};

export const deleteDocument = async (document: ScannedDocument): Promise<void> => {
  for (const image of document.images) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(image.uri);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(image.uri);
      }
    } catch (error) {
      console.error('Error deleting image:', error);
    }
  }
  
  if (document.pdfUri) {
    try {
      const fileInfo = await FileSystem.getInfoAsync(document.pdfUri);
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(document.pdfUri);
      }
    } catch (error) {
      console.error('Error deleting PDF:', error);
    }
  }
};

export const deleteImage = async (imageUri: string): Promise<void> => {
  try {
    const fileInfo = await FileSystem.getInfoAsync(imageUri);
    if (fileInfo.exists) {
      await FileSystem.deleteAsync(imageUri);
    }
  } catch (error) {
    console.error('Error deleting image:', error);
  }
};