import * as ImageManipulator from 'expo-image-manipulator';
import { ImageDimensions, CropRegion } from '../types';

const MAX_IMAGE_DIMENSION = 2048;
const QUALITY = 0.9;

export const enhanceImage = async (uri: string): Promise<string> => {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [
      {
        resize: {
          width: MAX_IMAGE_DIMENSION,
        },
      },
    ],
    {
      compress: QUALITY,
      format: ImageManipulator.SaveFormat.JPEG,
    }
  );
  
  return result.uri;
};

export const cropImage = async (
  uri: string,
  cropRegion: CropRegion
): Promise<string> => {
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [
      {
        crop: cropRegion,
      },
    ],
    {
      compress: QUALITY,
      format: ImageManipulator.SaveFormat.JPEG,
    }
  );
  
  return result.uri;
};

export const getImageDimensions = async (uri: string): Promise<ImageDimensions> => {
  const result = await ImageManipulator.manipulateAsync(uri, [], {
    format: ImageManipulator.SaveFormat.JPEG,
  });
  
  return {
    width: result.width,
    height: result.height,
  };
};

export const applyEnhancements = async (uri: string): Promise<string> => {
  const dimensions = await getImageDimensions(uri);
  
  let width = dimensions.width;
  let height = dimensions.height;
  
  if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
    if (width > height) {
      height = Math.round((height * MAX_IMAGE_DIMENSION) / width);
      width = MAX_IMAGE_DIMENSION;
    } else {
      width = Math.round((width * MAX_IMAGE_DIMENSION) / height);
      height = MAX_IMAGE_DIMENSION;
    }
  }
  
  const result = await ImageManipulator.manipulateAsync(
    uri,
    [
      {
        resize: {
          width,
          height,
        },
      },
    ],
    {
      compress: QUALITY,
      format: ImageManipulator.SaveFormat.JPEG,
    }
  );
  
  return result.uri;
};

export const detectEdges = (dimensions: ImageDimensions): CropRegion => {
  const margin = 0.05;
  const cropMarginX = Math.floor(dimensions.width * margin);
  const cropMarginY = Math.floor(dimensions.height * margin);
  
  return {
    originX: cropMarginX,
    originY: cropMarginY,
    width: dimensions.width - cropMarginX * 2,
    height: dimensions.height - cropMarginY * 2,
  };
};