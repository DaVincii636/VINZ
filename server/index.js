// Local development: runs the API on your computer
import 'dotenv/config';
import app from './app.js';

const port = process.env.API_PORT || 3001;
app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
