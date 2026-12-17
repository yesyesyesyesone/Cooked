// Parses one log file per message, so the scanner can read many files on several cores at once
import { parentPort } from 'node:worker_threads';
import { runParser } from './scan.js';

parentPort.on('message', ({ i, kind, file, root }) => {
  let res = [];
  try {
    res = runParser(kind, file, root);
  } catch {}
  parentPort.postMessage({ i, res });
});
