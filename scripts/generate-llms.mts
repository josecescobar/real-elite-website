import { writeLlmsFiles } from '../src/lib/llms-documents.ts';

const written = writeLlmsFiles();
console.log(`Wrote ${written.llms} and ${written.full}`);
