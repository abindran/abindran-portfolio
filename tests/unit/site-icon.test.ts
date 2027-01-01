import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const readPngDetails = (png: Buffer): { colorType: number; height: number; signature: string; width: number } => ({ colorType: png.readUInt8(25), height: png.readUInt32BE(20), signature: png.toString('latin1', 1, 4), width: png.readUInt32BE(16) });

test('offers a sharp icon at each size that browser tabs and Google use', () => {
  const ico = readFileSync('public/favicon.ico');
  const images = Array.from({ length: ico.readUInt16LE(4) }, (_, index) => {
    const entry = 6 + index * 16;
    const start = ico.readUInt32LE(entry + 12);

    return { listedWidth: ico.readUInt8(entry), ...readPngDetails(ico.subarray(start, start + ico.readUInt32LE(entry + 8))) };
  });

  expect(ico.readUInt16LE(2)).toBe(1);
  expect(images).toEqual([16, 32, 48, 96].map((size) => ({ colorType: 6, height: size, listedWidth: size, signature: 'PNG', width: size })));
});

test('fills the whole iPhone icon, because iPhones show see-through parts in black', () => {
  const opaque = 2;

  expect(readPngDetails(readFileSync('public/apple-touch-icon.png'))).toEqual({ colorType: opaque, height: 180, signature: 'PNG', width: 180 });
});
