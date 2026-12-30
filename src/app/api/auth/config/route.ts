import { connection } from 'next/server';

export async function GET() {
  await connection();
  return Response.json({ demoEnabled: process.env.ENABLE_DEMO_AUTH === 'true' }, {
    headers: { 'Cache-Control': 'no-store' },
  });
}
