import 'dotenv/config';
import { createApp } from './app.js';
import { initDb } from './db.js';

const PORT = Number(process.env.PORT || 4000);

await initDb();
const app = createApp();

app.listen(PORT, () => {
  console.log(`ASD Assistance Backend listening on port ${PORT}`);
});
