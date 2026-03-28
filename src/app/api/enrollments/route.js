import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { sendParentConfirmation, sendAdminNotification } from '../../../lib/mailer';

const DATA_FILE = path.join(process.cwd(), 'data', 'enrollments.json');

function readData() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')); }
  catch { return []; }
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export async function GET() {
  return NextResponse.json(readData());
}

export async function POST(request) {
  const body = await request.json();
  const entry = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    childName: body.childName,
    childAge: body.childAge,
    parentName: body.parentName,
    email: body.email,
    phone: body.phone,
    batch: body.batch,
    date: new Date().toISOString(),
  };
  const data = readData();
  data.push(entry);
  writeData(data);

  // Send emails in background (don't block API response)
  Promise.all([
    sendParentConfirmation(entry),
    sendAdminNotification(entry),
  ]).catch(err => console.error('Email send error:', err));

  return NextResponse.json(entry, { status: 201 });
}
