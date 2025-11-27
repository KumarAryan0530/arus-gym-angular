const fs = require('fs');
const path = require('path');

// Read .env file
const envPath = path.join(__dirname, '.env');
const envContent = fs.readFileSync(envPath, 'utf8');

// Parse GEMINI_API_KEY
const match = envContent.match(/GEMINI_API_KEY=(.+)/);
const apiKey = match ? match[1].trim() : '';

// Read index.html
const indexPath = path.join(__dirname, 'src', 'index.html');
let indexContent = fs.readFileSync(indexPath, 'utf8');

// Replace placeholder with actual API key
indexContent = indexContent.replace(
  /window\.GEMINI_API_KEY = ['"][^'"]*['"]/,
  `window.GEMINI_API_KEY = '${apiKey}'`
);

// Write back to index.html
fs.writeFileSync(indexPath, indexContent);

console.log('✅ API key injected into index.html from .env file');
