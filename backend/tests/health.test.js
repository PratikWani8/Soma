import app from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';

async function testBackend() {
  console.log('[Test] Connecting to DB...');
  await connectDatabase();
  console.log('[Test] Database connected.');

  const server = app.listen(5099, async () => {
    console.log('[Test] Server listening on port 5099.');
    try {
      const response = await fetch('http://localhost:5099/api/health');
      const data = await response.json();
      console.log('[Test] Health API response:', JSON.stringify(data));
      if (data.success && data.data.status === 'ONLINE') {
        console.log('[Test SUCCESS] Backend is operational.');
      } else {
        console.error('[Test FAIL] Unexpected health response:', data);
      }
    } catch (e) {
      console.error('[Test FAIL] Health check request failed:', e);
    } finally {
      server.close(async () => {
        await disconnectDatabase();
        console.log('[Test] Teardown complete.');
        process.exit(0);
      });
    }
  });
}

testBackend();
