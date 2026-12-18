if (process.env.NODE_ENV === 'production') {
  console.error('FATAL: Cannot start demo server when NODE_ENV=production.');
  process.exit(1);
}

process.env.DEMO_MODE = 'true';
if (!process.env.DEMO_DATABASE_URI) {
  process.env.DEMO_DATABASE_URI = 'mongodb://127.0.0.1:27017/hotelease_demo';
}

await import('../server.js');
