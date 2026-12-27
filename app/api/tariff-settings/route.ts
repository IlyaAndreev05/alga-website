import { randomUUID, createHash, timingSafeEqual } from 'node:crypto';
import { readFile, rename, unlink, writeFile } from 'node:fs/promises';
import { isAbsolute } from 'node:path';
import { tariffs } from '@/config/tariffs';
import { applyTariffValues, tariffSchema, tariffValues } from '@/lib/tariffValues';

const json = (value: unknown, status = 200) =>
  Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });
const hash = (value: string) => createHash('sha256').update(value).digest();

function filePath() {
  const path = process.env.ALGA_TARIFF_FILE;
  return path && isAbsolute(path) ? path : null;
}

// POST reads the public rates without caching and keeps this server endpoint out of static exports.
export async function POST() {
  const path = filePath();
  if (!path) return json(null, 503);
  try {
    const data = JSON.parse(await readFile(path, 'utf8'));
    if (data.schema !== tariffSchema) return json(null, 409);
    applyTariffValues(data.values);
    return json(data);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return json({ schema: tariffSchema, values: tariffValues(tariffs) });
    }
    return json(null, 503);
  }
}

export async function PUT(request: Request) {
  const path = filePath();
  const token = process.env.ALGA_TARIFF_ADMIN_TOKEN;
  if (!path || !token) return json(null, 503);
  const authorization = request.headers.get('authorization') ?? '';
  if (!timingSafeEqual(hash(authorization), hash('Bearer ' + token))) return json(null, 401);

  const reader = request.body?.getReader();
  if (!reader) return json(null, 400);
  const chunks: Uint8Array[] = [];
  let size = 0;
  let values: number[];
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > 16_384) {
        void reader.cancel().catch(() => {});
        return json(null, 413);
      }
      chunks.push(value);
    }
    const input = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (input.schema !== tariffSchema) return json(null, 409);
    values = tariffValues(applyTariffValues(input.values));
  } catch {
    return json(null, 400);
  }

  const temporary = path + '.' + randomUUID();
  try {
    await writeFile(temporary, JSON.stringify({ schema: tariffSchema, values }), {
      flag: 'wx',
      mode: 0o600,
    });
    await rename(temporary, path);
    return json({ saved: true });
  } catch {
    return json(null, 503);
  } finally {
    await unlink(temporary).catch(() => {});
  }
}
