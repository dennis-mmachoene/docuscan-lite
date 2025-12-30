import { Camera } from 'expo-camera';
import * as MediaLibrary from 'expo-media-library';
import { Alert } from 'react-native';

export const requestCameraPermission = async (): Promise<boolean> => {
  const { status } = await Camera.requestCameraPermissionsAsync();
  
  if (status !== 'granted') {
    Alert.alert(
      'Camera Permission Required',
      'DocuScan Lite needs camera access to scan documents.',
      [{ text: 'OK' }]
    );
    return false;
  }
  
  return true;
};

export const requestMediaLibraryPermission = async (): Promise<boolean> => {
  const { status } = await MediaLibrary.requestPermissionsAsync();
  
  if (status !== 'granted') {
    Alert.alert(
      'Media Library Permission Required',
      'DocuScan Lite needs media library access to save scanned documents.',
      [{ text: 'OK' }]
    );
    return false;
  }
  
  return true;
};

export const checkCameraPermission = async (): Promise<boolean> => {
  const { status } = await Camera.getCameraPermissionsAsync();
  return status === 'granted';
};