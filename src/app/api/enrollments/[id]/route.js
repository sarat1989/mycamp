import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'enrollments.json');

function readData() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); }
  catch { return []; }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  const data = readData().filter(e => e.id !== id);
  writeData(data);
  return NextResponse.json({ success: true });
}
