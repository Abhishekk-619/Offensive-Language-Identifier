/**
 * Utility functions for audio processing
 */

/**
 * Converts an AudioBuffer to a WAV Blob
 * @param {AudioBuffer} audioBuffer - The audio buffer to convert
 * @returns {Blob} - WAV format blob
 */
export function audioBufferToWav(audioBuffer) {
  const numOfChannels = audioBuffer.numberOfChannels;
  const length = audioBuffer.length * numOfChannels * 2;
  const buffer = new ArrayBuffer(44 + length);
  const view = new DataView(buffer);
  const sampleRate = audioBuffer.sampleRate;
  const channels = [];
  let offset = 0;
  let pos = 0;

  // Extract channels
  for (let i = 0; i < numOfChannels; i++) {
    channels.push(audioBuffer.getChannelData(i));
  }

  // Write WAV header
  // "RIFF" chunk descriptor
  writeString(view, pos, 'RIFF'); pos += 4;
  view.setUint32(pos, 36 + length, true); pos += 4;
  writeString(view, pos, 'WAVE'); pos += 4;

  // "fmt " sub-chunk
  writeString(view, pos, 'fmt '); pos += 4;
  view.setUint32(pos, 16, true); pos += 4; // subchunk1size (16 for PCM)
  view.setUint16(pos, 1, true); pos += 2; // audio format (1 for PCM)
  view.setUint16(pos, numOfChannels, true); pos += 2; // num of channels
  view.setUint32(pos, sampleRate, true); pos += 4; // sample rate
  view.setUint32(pos, sampleRate * numOfChannels * 2, true); pos += 4; // byte rate
  view.setUint16(pos, numOfChannels * 2, true); pos += 2; // block align
  view.setUint16(pos, 16, true); pos += 2; // bits per sample

  // "data" sub-chunk
  writeString(view, pos, 'data'); pos += 4;
  view.setUint32(pos, length, true); pos += 4; // subchunk2size

  // Write interleaved audio data
  offset = pos;
  for (let i = 0; i < audioBuffer.length; i++) {
    for (let ch = 0; ch < numOfChannels; ch++) {
      // Convert float32 to int16
      const sample = Math.max(-1, Math.min(1, channels[ch][i]));
      const int16 = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
      view.setInt16(offset, int16, true);
      offset += 2;
    }
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

/**
 * Helper function to write a string to a DataView
 */
function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}