/**
 * Resource fetcher for react-native-executorch.
 *
 * Not react-native-executorch-expo-resource-fetcher: its 0.9.0 release extends
 * BaseResourceFetcherClass, which the Gemma 4 fork does not export. Importing it
 * throws "Super expression must either be null or a function" at module load, so
 * the app never registers its root component. The fork's ResourceFetcherAdapter
 * only needs fetch() and readAsString(), so the adapter is implemented here.
 */
import * as FileSystem from 'expo-file-system/legacy';
import type { initExecutorch } from 'react-native-executorch';

type ResourceFetcherAdapter = Parameters<typeof initExecutorch>[0]['resourceFetcher'];

const CACHE_DIR = `${FileSystem.documentDirectory}react-native-executorch/`;

function hash(input: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function stripFileScheme(path: string): string {
  return path.startsWith('file://') ? path.slice('file://'.length) : path;
}

function cachePath(url: string): string {
  const name = url.split('?')[0].split('/').pop() || 'resource';
  return `${CACHE_DIR}${hash(url)}-${name}`;
}

/** Downloads one URL into the cache. A finished file is reused; a partial download never is. */
async function downloadToCache(url: string, onProgress: (fraction: number) => void): Promise<string> {
  const target = cachePath(url);
  const existing = await FileSystem.getInfoAsync(target);
  if (existing.exists) {
    onProgress(1);
    return stripFileScheme(target);
  }
  await FileSystem.makeDirectoryAsync(CACHE_DIR, { intermediates: true });
  const partial = `${target}.part`;
  const download = FileSystem.createDownloadResumable(url, partial, {}, (progress) => {
    if (progress.totalBytesExpectedToWrite > 0) {
      onProgress(progress.totalBytesWritten / progress.totalBytesExpectedToWrite);
    }
  });
  const result = await download.downloadAsync();
  if (!result || result.status < 200 || result.status >= 300) {
    await FileSystem.deleteAsync(partial, { idempotent: true });
    throw new Error(`Download failed (HTTP ${result?.status ?? 'none'}): ${url}`);
  }
  await FileSystem.moveAsync({ from: partial, to: target });
  onProgress(1);
  return stripFileScheme(target);
}

export const deftResourceFetcher: ResourceFetcherAdapter = {
  async fetch(callback, ...sources) {
    const paths: string[] = [];
    for (let i = 0; i < sources.length; i++) {
      const source = sources[i];
      if (typeof source !== 'string') {
        throw new Error('deftResourceFetcher only accepts string sources (URLs or file paths)');
      }
      const reportProgress = (fraction: number) => callback((i + fraction) / sources.length);
      if (/^https?:\/\//.test(source)) {
        paths.push(await downloadToCache(source, reportProgress));
      } else {
        paths.push(stripFileScheme(source));
        reportProgress(1);
      }
    }
    return paths;
  },
  readAsString(path) {
    return FileSystem.readAsStringAsync(path.startsWith('file://') ? path : `file://${path}`);
  },
};
