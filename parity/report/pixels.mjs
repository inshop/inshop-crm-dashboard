import { PNG } from 'pngjs';

// The share of differing pixels of two PNG files, from 0 to 1. The two images sit at the top left.
// A pixel outside the overlap of the two sizes counts as differing, and so does an overlap pixel
// whose RGBA values differ. The share is shown in the report and never fails a check.
/**
 * @param {Buffer} first
 * @param {Buffer} second
 * @returns {number}
 */
export function pixelShare(first, second) {
  const a = PNG.sync.read(first);
  const b = PNG.sync.read(second);
  const overlapWidth = Math.min(a.width, b.width);
  const overlapHeight = Math.min(a.height, b.height);
  const overlap = overlapWidth * overlapHeight;
  const total = a.width * a.height + b.width * b.height - overlap;
  if (total === 0) {
    return 0;
  }
  let differing = total - overlap;
  for (let y = 0; y < overlapHeight; y += 1) {
    for (let x = 0; x < overlapWidth; x += 1) {
      if (!samePixel(a, b, x, y)) {
        differing += 1;
      }
    }
  }
  return differing / total;
}

// Compares the four bytes of one pixel at the same place of both images.
/**
 * @param {import('pngjs').PNGWithMetadata} a
 * @param {import('pngjs').PNGWithMetadata} b
 * @param {number} x
 * @param {number} y
 * @returns {boolean}
 */
function samePixel(a, b, x, y) {
  const first = (y * a.width + x) * 4;
  const second = (y * b.width + x) * 4;
  return a.data.subarray(first, first + 4).equals(b.data.subarray(second, second + 4));
}
