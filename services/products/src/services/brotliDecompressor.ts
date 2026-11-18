import { brotliDecompress, constants } from "node:zlib";
import { promisify } from "node:util";

const decompress = promisify(brotliDecompress);

export const MAX_COMPRESSED_BYTES = 1024 * 1024;
export const MAX_DECOMPRESSED_BYTES = 10 * 1024 * 1024;

export async function decompressUntrustedData(
  compressedData: Buffer
): Promise<Buffer> {
  if (!Buffer.isBuffer(compressedData)) {
    throw new TypeError("Compressed payload must be a buffer");
  }
  if (compressedData.length === 0) {
    throw new TypeError("Compressed payload must not be empty");
  }
  if (compressedData.length > MAX_COMPRESSED_BYTES) {
    throw new RangeError("Compressed payload exceeds the 1 MiB limit");
  }

  return decompress(compressedData, {
    maxOutputLength: MAX_DECOMPRESSED_BYTES,
    params: {
      [constants.BROTLI_DECODER_PARAM_LARGE_WINDOW]: 0,
    },
  });
}
