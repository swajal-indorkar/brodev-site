#!/usr/bin/env node
/**
 * Zero-dependency CSV -> tracker/index.html synchronizer.
 * Single source of truth: tracker/content_tracker.csv
 *
 * Usage:
 *   node tracker/sync_tracker.mjs          # update tracker/index.html from CSV
 *   node tracker/sync_tracker.mjs --check  # verify in-sync (non-zero exit on drift)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TRACKER_DIR = path.dirname(fileURLToPath(import.meta.url));
const CSV_PATH = path.join(TRACKER_DIR, 'content_tracker.csv');
const HTML_PATH = path.join(TRACKER_DIR, 'index.html');

const BEGIN_MARKER = '// BEGIN_CSV_SYNC:DEFAULT_ITEMS';
const END_MARKER = '// END_CSV_SYNC:DEFAULT_ITEMS';

const EXPECTED_HEADERS = [
  'ID',
  'Subject',
  'Unit / Part',
  'Title',
  'Hrs',
  'Marks',
  'Format',
  'Duration',
  'FPS',
  'Voice Status',
  'Video Status',
  'Note Status',
  'IG Posted',
  'Video File',
  'Poster File',
  'Note File',
  'Remarks',
];

const ALLOWED_VOICE = new Set(['Bunty v4 Done', 'Bunty Done', 'Pre-Bunty', 'Pending']);
const ALLOWED_VIDEO = new Set(['Done', 'In Progress', 'Needs Fix', 'Pending']);
const ALLOWED_POSTED = new Set(['Yes', 'No']);
const SAFE_REL_URL = /^\.\.\/(?:videos|assets)\/[a-zA-Z0-9._/-]+(?:\?[a-zA-Z0-9=&_-]+)?$/;

const checkMode = process.argv.includes('--check');
const strictFiles = process.argv.includes('--strict-files');

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      if (field.length !== 0) {
        throw new Error(`Unexpected quote mid-field at row ${rows.length + 1}, col ${row.length + 1}`);
      }
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field);
      field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else if (ch === '\n') {
      row.push(field);
      field = '';
      if (row.length > 1 || row[0] !== '') rows.push(row);
      row = [];
    } else {
      field += ch;
    }
  }

  if (inQuotes) {
    throw new Error(`Unclosed quoted field in CSV at row ${rows.length + 1}`);
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.length > 1 || row[0] !== '') rows.push(row);
  }
  return rows;
}

function parseNoteStatus(raw) {
  const s = raw.trim();
  if (s === 'Pending') return { note: 'Pending', noteCode: '—' };
  if (s === 'Done') return { note: 'Done', noteCode: '—' };
  const match = s.match(/^Done\s*\(([^)]+)\)$/i);
  if (match) {
    const noteCode = match[1]
      .split(/\s*(?:&|,)\s*/)
      .map(part => part.trim())
      .filter(Boolean)
      .join(', ');
    return { note: 'Done', noteCode: noteCode || '—' };
  }
  throw new Error(`Invalid Note Status value: "${raw}"`);
}

function validateRelPath(val, colName, id, warnings) {
  const s = val.trim();
  if (!s) return '';
  if (!SAFE_REL_URL.test(s) || s.includes('/../')) {
    throw new Error(`[${id}] Invalid relative path in "${colName}": "${s}"`);
  }
  const cleanRel = s.split('?')[0];
  const absPath = path.resolve(TRACKER_DIR, cleanRel);
  if (!fs.existsSync(absPath)) {
    warnings.push(`[${id}] Missing file on disk for "${colName}": ${cleanRel}`);
  }
  return s;
}

function csvToItems(csvText) {
  const rows = parseCSV(csvText);
  if (rows.length < 2) {
    throw new Error(`CSV must contain a header row and at least 1 data row (found ${rows.length})`);
  }

  const header = rows[0].map(h => h.trim());
  if (
    header.length !== EXPECTED_HEADERS.length ||
    !EXPECTED_HEADERS.every((col, idx) => header[idx] === col)
  ) {
    throw new Error(
      `CSV header mismatch.\nExpected: ${EXPECTED_HEADERS.join(',')}\nActual:   ${header.join(',')}`
    );
  }

  const seenIds = new Set();
  const warnings = [];
  const items = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    if (r.length !== EXPECTED_HEADERS.length) {
      throw new Error(
        `CSV row ${i + 1} (${r[0] || 'unknown'}) has ${r.length} columns; expected ${EXPECTED_HEADERS.length}`
      );
    }

    const [
      id,
      subj,
      unit,
      title,
      hrs,
      marks,
      format,
      duration,
      fps,
      voice,
      video,
      noteStatus,
      igPosted,
      videoFile,
      posterFile,
      noteFile,
      remarks,
    ] = r;

    if (!id.trim() || !subj.trim() || !title.trim()) {
      throw new Error(`CSV row ${i + 1} is missing required ID/Subject/Title`);
    }
    if (seenIds.has(id)) {
      throw new Error(`Duplicate ID "${id}" at CSV row ${i + 1}`);
    }
    seenIds.add(id);

    if (!ALLOWED_VOICE.has(voice)) {
      throw new Error(`[${id}] Invalid Voice Status "${voice}"`);
    }
    if (!ALLOWED_VIDEO.has(video)) {
      throw new Error(`[${id}] Invalid Video Status "${video}"`);
    }
    if (!ALLOWED_POSTED.has(igPosted)) {
      throw new Error(`[${id}] Invalid IG Posted "${igPosted}" (expected Yes/No)`);
    }

    const { note, noteCode } = parseNoteStatus(noteStatus);
    const videoSrc = validateRelPath(videoFile, 'Video File', id, warnings);
    const poster = validateRelPath(posterFile, 'Poster File', id, warnings);
    const noteImg = validateRelPath(noteFile, 'Note File', id, warnings);

    items.push({
      id,
      subj,
      unit,
      title,
      hrs,
      marks,
      format,
      duration,
      fps,
      voice,
      video,
      note,
      noteCode,
      posted: igPosted === 'Yes',
      videoSrc,
      poster,
      noteImg,
      remarks,
    });
  }

  return { items, warnings };
}

function jsLiteral(value) {
  return JSON.stringify(value).replaceAll('</', '<\\/');
}

function formatDefaultItemsBlock(items, indent) {
  const lines = [
    `${indent}${BEGIN_MARKER}`,
    `${indent}const DEFAULT_ITEMS = [`,
  ];

  for (const it of items) {
    const props = [
      `id:${jsLiteral(it.id)}`,
      `subj:${jsLiteral(it.subj)}`,
      `unit:${jsLiteral(it.unit)}`,
      `title:${jsLiteral(it.title)}`,
      `hrs:${jsLiteral(it.hrs)}`,
      `marks:${jsLiteral(it.marks)}`,
      `format:${jsLiteral(it.format)}`,
      `duration:${jsLiteral(it.duration)}`,
      `fps:${jsLiteral(it.fps)}`,
      `voice:${jsLiteral(it.voice)}`,
      `video:${jsLiteral(it.video)}`,
      `note:${jsLiteral(it.note)}`,
      `noteCode:${jsLiteral(it.noteCode)}`,
      `posted:${it.posted ? 'true' : 'false'}`,
      `videoSrc:${jsLiteral(it.videoSrc)}`,
      `poster:${jsLiteral(it.poster)}`,
      `noteImg:${jsLiteral(it.noteImg)}`,
      `remarks:${jsLiteral(it.remarks)}`,
    ];
    lines.push(`${indent}  { ${props.join(', ')} },`);
  }

  lines.push(`${indent}];`);
  lines.push(`${indent}${END_MARKER}`);
  return lines.join('\n');
}

function findSyncBlock(html) {
  const beginIdx = html.indexOf(BEGIN_MARKER);
  const endIdx = html.indexOf(END_MARKER);
  if (beginIdx === -1 || endIdx === -1) {
    throw new Error(
      `Missing sync markers in tracker/index.html (${BEGIN_MARKER} / ${END_MARKER})`
    );
  }
  if (html.indexOf(BEGIN_MARKER, beginIdx + 1) !== -1 || html.indexOf(END_MARKER, endIdx + 1) !== -1) {
    throw new Error('Duplicate sync markers found in tracker/index.html');
  }
  if (endIdx < beginIdx) {
    throw new Error('Sync end marker appears before begin marker in tracker/index.html');
  }

  const lineStart = html.lastIndexOf('\n', beginIdx) + 1;
  const indent = html.slice(lineStart, beginIdx);
  const blockEnd = endIdx + END_MARKER.length;
  return { start: lineStart, end: blockEnd, indent, content: html.slice(lineStart, blockEnd) };
}

function validateReferencedNotes(html, items, warnings) {
  const match = html.match(/const ALL_NOTES = \[([\s\S]*?)\];/);
  if (!match) {
    warnings.push('Could not locate ALL_NOTES array in tracker/index.html for cross-check');
    return;
  }
  const noteIds = new Set([...match[1].matchAll(/\bid\s*:\s*['"]([^'"]+)['"]/g)].map(m => m[1]));
  for (const it of items) {
    if (it.note === 'Done' && it.noteCode && it.noteCode !== '—') {
      for (const code of it.noteCode.split(',').map(s => s.trim()).filter(Boolean)) {
        if (!noteIds.has(code)) {
          warnings.push(`[${it.id}] Note code "${code}" not found in ALL_NOTES in tracker/index.html`);
        }
      }
    }
  }
}

function main() {
  const csvText = fs.readFileSync(CSV_PATH, 'utf8');
  const htmlText = fs.readFileSync(HTML_PATH, 'utf8');

  const { items, warnings } = csvToItems(csvText);
  validateReferencedNotes(htmlText, items, warnings);

  for (const w of warnings) {
    console.warn(`WARN: ${w}`);
  }
  if (strictFiles && warnings.some(w => w.includes('Missing file on disk'))) {
    console.error('ERROR: --strict-files enabled and one or more referenced files are missing.');
    process.exit(1);
  }

  const block = findSyncBlock(htmlText);
  const generated = formatDefaultItemsBlock(items, block.indent);

  if (checkMode) {
    if (block.content !== generated) {
      console.error('DRIFT DETECTED: tracker/index.html DEFAULT_ITEMS does not match tracker/content_tracker.csv');
      const curLines = block.content.split('\n');
      const expLines = generated.split('\n');
      const maxLen = Math.max(curLines.length, expLines.length);
      let shown = 0;
      for (let i = 0; i < maxLen && shown < 10; i++) {
        if (curLines[i] !== expLines[i]) {
          console.error(`  Line +${i + 1}:`);
          console.error(`    html: ${curLines[i] ?? '<missing>'}`);
          console.error(`    csv : ${expLines[i] ?? '<missing>'}`);
          shown++;
        }
      }
      console.error('Run `node tracker/sync_tracker.mjs` to resync.');
      process.exit(1);
    }
    console.log(`OK: tracker/index.html is in sync with tracker/content_tracker.csv (${items.length} rows).`);
    return;
  }

  if (block.content === generated) {
    console.log(`Already in sync: ${items.length} rows in tracker/index.html.`);
    return;
  }

  const updated = htmlText.slice(0, block.start) + generated + htmlText.slice(block.end);
  fs.writeFileSync(HTML_PATH, updated, 'utf8');
  console.log(`Synced ${items.length} rows from tracker/content_tracker.csv into tracker/index.html.`);
}

main();
