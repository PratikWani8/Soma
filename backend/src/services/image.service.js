import fs from 'fs';
import path from 'path';

/**
 * Image dimensions and metadata parser for PNG, JPEG, and TIFF
 */
export class ImageService {
  /**
   * Reads basic image dimensions directly from file headers
   */
  static getImageDimensions(filePath) {
    const buffer = fs.readFileSync(filePath);
    
    // Check PNG signature: 89 50 4E 47 0D 0A 1A 0A
    if (buffer.length > 24 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) {
      const width = buffer.readUInt32BE(16);
      const height = buffer.readUInt32BE(20);
      return { width, height, format: 'png' };
    }

    // Check JPEG signature: FF D8
    if (buffer.length > 4 && buffer[0] === 0xFF && buffer[1] === 0xD8) {
      let offset = 2;
      while (offset < buffer.length) {
        if (buffer[offset] !== 0xFF) break;
        const marker = buffer[offset + 1];
        // SOF0 (0xC0) or SOF2 (0xC2)
        if (marker === 0xC0 || marker === 0xC1 || marker === 0xC2) {
          const height = buffer.readUInt16BE(offset + 5);
          const width = buffer.readUInt16BE(offset + 7);
          return { width, height, format: 'jpeg' };
        }
        const length = buffer.readUInt16BE(offset + 2);
        offset += 2 + length;
      }
    }

    // Check TIFF signature: II (little-endian: 49 49 2A 00) or MM (big-endian: 4D 4D 00 2A)
    if (buffer.length > 8 && ((buffer[0] === 0x49 && buffer[1] === 0x49) || (buffer[0] === 0x4D && buffer[1] === 0x4D))) {
      const isLittle = buffer[0] === 0x49;
      const ifdOffset = isLittle ? buffer.readUInt32LE(4) : buffer.readUInt32BE(4);
      if (ifdOffset < buffer.length - 2) {
        const numEntries = isLittle ? buffer.readUInt16LE(ifdOffset) : buffer.readUInt16BE(ifdOffset);
        let width = 0;
        let height = 0;
        for (let i = 0; i < numEntries; i++) {
          const entryOffset = ifdOffset + 2 + (i * 12);
          if (entryOffset + 12 > buffer.length) break;
          const tag = isLittle ? buffer.readUInt16LE(entryOffset) : buffer.readUInt16BE(entryOffset);
          const type = isLittle ? buffer.readUInt16LE(entryOffset + 2) : buffer.readUInt16BE(entryOffset + 2);
          const val = (type === 3) // SHORT
            ? (isLittle ? buffer.readUInt16LE(entryOffset + 8) : buffer.readUInt16BE(entryOffset + 8))
            : (isLittle ? buffer.readUInt32LE(entryOffset + 8) : buffer.readUInt32BE(entryOffset + 8));

          if (tag === 256) width = val; // ImageWidth
          if (tag === 257) height = val; // ImageLength
        }
        if (width > 0 && height > 0) {
          return { width, height, format: 'tiff' };
        }
      }
    }

    // Fallback if not recognized
    return { width: 2048, height: 2048, format: 'unknown' };
  }

  /**
   * Parse scientific filename metadata if formatted by mission (e.g. LROC NAC M1123456789RE_GSD0.50.png)
   */
  static extractMetadataFromFilename(filename) {
    const meta = {
      detectedGsd: null,
      suspectedMission: 'LROC',
    };

    const gsdMatch = filename.match(/GSD[_-]?([0-9.]+)/i) || filename.match(/([0-9.]+)mpp/i);
    if (gsdMatch) {
      meta.detectedGsd = parseFloat(gsdMatch[1]);
    }

    return meta;
  }
}
