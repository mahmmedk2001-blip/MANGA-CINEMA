import fs from 'node:fs';
const path = new URL('../src/App.tsx', import.meta.url);
let s = fs.readFileSync(path, 'utf8');
const old = `      return saved
        ? JSON.parse(saved)
        : {`;
const replacement = `      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") delete parsed.tmdbApiKey;
        return parsed;
      }
      return {`;
if (!s.includes(old)) throw new Error('Could not locate saved settings loader.');
s = s.replace(old, replacement);
fs.writeFileSync(path, s, 'utf8');
console.log('Removed any legacy browser-stored TMDB key from settings load.');
