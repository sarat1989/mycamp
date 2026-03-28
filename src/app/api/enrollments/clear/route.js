import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'enrollments.json');

export async function DELETE() {
  fs.writeFileSync(DATA_FILE, JSON.stringify([], null, 2));
  return NextResponse.json({ success: true });
}
