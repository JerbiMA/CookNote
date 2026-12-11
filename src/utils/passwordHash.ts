import {
  Buffer,
  pbkdf2,
  randomBytes,
  timingSafeEqual,
} from 'react-native-quick-crypto';

const ITERATIONS = 600_000;
const KEY_LENGTH = 32;
const DIGEST = 'sha256';

function deriveKey(password: string, salt: string, iterations: number) {
  return new Promise<Buffer>((resolve, reject) => {
    pbkdf2(password, salt, iterations, KEY_LENGTH, DIGEST, (error, key) => {
      if (error !== null) {
        reject(error);
      } else if (key === undefined) {
        reject(new Error('Password hash could not be generated.'));
      } else {
        resolve(key);
      }
    });
  });
}

export async function createPasswordHash(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt, ITERATIONS);
  return `${ITERATIONS}:${salt}:${key.toString('hex')}`;
}

export async function verifyPasswordHash(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const [iterationText, salt, keyText, extraPart] = storedHash.split(':');
  const iterations = Number(iterationText);

  if (
    extraPart !== undefined ||
    salt === undefined ||
    keyText === undefined ||
    !Number.isSafeInteger(iterations) ||
    iterations < 1 ||
    !/^[0-9a-f]{32}$/i.test(salt) ||
    !/^[0-9a-f]{64}$/i.test(keyText)
  ) {
    return false;
  }

  const expectedKey = Buffer.from(keyText, 'hex');
  const actualKey = await deriveKey(password, salt, iterations);
  return timingSafeEqual(actualKey, expectedKey);
}
