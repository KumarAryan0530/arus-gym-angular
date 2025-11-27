export const environment = {
  production: true,
  apiKey: ''
};

if (typeof process !== 'undefined' && process.env) {
  environment.apiKey = process.env['GEMINI_API_KEY'] || '';
}
