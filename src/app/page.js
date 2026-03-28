'use client';
import { useEffect } from 'react';

export default function Home() {
  useEffect(() => {
    window.location.replace('/main/index.html');
  }, []);

  return null;
}
