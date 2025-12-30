export interface ScannedImage {
  id: string;
  uri: string;
  timestamp: number;
  width: number;
  height: number;
}

export interface ScannedDocument {
  id: string;
  name: string;
  images: ScannedImage[];
  pdfUri?: string;
  createdAt: number;
  updatedAt: number;
}

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface CropRegion {
  originX: number;
  originY: number;
  width: number;
  height: number;
}

export type NavigationParamList = {
  Home: undefined;
  Camera: undefined;
  ImagePreview: { imageUri: string; documentId?: string };
  Documents: undefined;
};