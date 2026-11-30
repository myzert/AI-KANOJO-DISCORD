const axios = require('axios');
const fs = require('fs');

/**
 * Helper to process image input for Vision models (Gemini, GPT-4o, Groq Vision)
 * Supports URL, local file path, or Discord attachment
 */
async function prepareImagePayload(imageSource) {
  if (!imageSource) return null;

  try {
    let base64Data = '';
    let mimeType = 'image/jpeg';

    if (Buffer.isBuffer(imageSource)) {
      base64Data = imageSource.toString('base64');
    } else if (typeof imageSource === 'string') {
      if (imageSource.startsWith('data:')) {
        const parts = imageSource.split(',');
        const mimeMatch = parts[0].match(/:(.*?);/);
        if (mimeMatch) mimeType = mimeMatch[1];
        base64Data = parts[1];
      } else if (imageSource.startsWith('http://') || imageSource.startsWith('https://')) {
        const response = await axios.get(imageSource, {
          responseType: 'arraybuffer',
          timeout: 10000,
        });
        const contentType = response.headers['content-type'];
        if (contentType) mimeType = contentType.split(';')[0];
        base64Data = Buffer.from(response.data).toString('base64');
      } else if (fs.existsSync(imageSource)) {
        const buffer = fs.readFileSync(imageSource);
        const ext = imageSource.split('.').pop().toLowerCase();
        if (ext === 'png') mimeType = 'image/png';
        else if (ext === 'webp') mimeType = 'image/webp';
        else if (ext === 'gif') mimeType = 'image/gif';
        base64Data = buffer.toString('base64');
      }
    }

    if (!base64Data) return null;

    return {
      mimeType,
      base64Data,
      dataUrl: `data:${mimeType};base64,${base64Data}`,
    };
  } catch (err) {
    console.warn('[Vision Helper Error]:', err.message);
    return null;
  }
}

module.exports = { prepareImagePayload };
