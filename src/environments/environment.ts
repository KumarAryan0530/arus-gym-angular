export const environment = {
  production: false,
  apiKey: ''
};

// This will be replaced at build time
if (typeof process !== 'undefined' && process.env) {
  environment.apiKey = process.env['GEMINI_API_KEY'] || '';
}
