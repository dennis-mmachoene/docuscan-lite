import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';
import { ScannedImage } from '../types';

export const generatePDF = async (
  images: ScannedImage[],
  documentName: string
): Promise<string> => {
  const htmlContent = await buildHTMLContent(images);
  
  const { uri } = await Print.printToFileAsync({
    html: htmlContent,
    base64: false,
  });
  
  return uri;
};

const buildHTMLContent = async (images: ScannedImage[]): Promise<string> => {
  const imageElements = await Promise.all(
    images.map(async (image, index) => {
      const base64 = await FileSystem.readAsStringAsync(image.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      
      return `
        <div class="page">
          <img src="data:image/jpeg;base64,${base64}" />
        </div>
        ${index < images.length - 1 ? '<div class="page-break"></div>' : ''}
      `;
    })
  );
  
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }
          
          body {
            font-family: Arial, sans-serif;
          }
          
          .page {
            width: 100%;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            page-break-after: always;
          }
          
          .page img {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
          }
          
          .page-break {
            page-break-after: always;
            height: 0;
          }
          
          @media print {
            .page {
              margin: 0;
              page-break-after: always;
            }
          }
        </style>
      </head>
      <body>
        ${imageElements.join('\n')}
      </body>
    </html>
  `;
};

export const sharePDF = async (pdfUri: string, documentName: string): Promise<void> => {
  const { getInfoAsync } = FileSystem;
  const info = await getInfoAsync(pdfUri);
  
  if (!info.exists) {
    throw new Error('PDF file does not exist');
  }
};