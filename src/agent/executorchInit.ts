/**
 * Registers the resource fetcher for react-native-executorch. Imported first in
 * index.ts: ES imports are hoisted, so a call inside index.ts would run after App's
 * module graph, and executorch hooks there would fail with "adapter is not initialized".
 */
import { initExecutorch } from 'react-native-executorch';
import { deftResourceFetcher } from './resourceFetcher';

initExecutorch({ resourceFetcher: deftResourceFetcher });
