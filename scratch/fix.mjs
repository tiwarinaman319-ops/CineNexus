import fs from 'fs';
import path from 'path';

const filesToFix = [
  'app/schedule/page.tsx',
  'app/scene-search/page.tsx',
  'app/components/Sidebar.tsx',
  'app/api/scene-engine/route.ts',
  'app/anime/page.tsx'
];

for (const file of filesToFix) {
  const filepath = path.join(process.cwd(), file);
  if (fs.existsSync(filepath)) {
    let content = fs.readFileSync(filepath, 'utf-8');
    content = content.replace(/aniwatchtv\.to/g, 'hianimes.se');
    content = content.replace(/AniWatch/g, 'HiAnime');
    content = content.replace(/aniwatch/g, 'hianime');
    fs.writeFileSync(filepath, content);
  }
}

const pagesToMakeDynamic = [
  'app/page.tsx',
  'app/search/page.tsx',
  'app/anime/page.tsx',
  'app/movies/page.tsx',
  'app/schedule/page.tsx',
  'app/scene-search/page.tsx'
];

const dynamicExport = "\nexport const dynamic = 'force-dynamic';\n";

for (const file of pagesToMakeDynamic) {
  const filepath = path.join(process.cwd(), file);
  if (fs.existsSync(filepath)) {
    let content = fs.readFileSync(filepath, 'utf-8');
    if (!content.includes('export const dynamic')) {
      const lines = content.split('\n');
      let lastImportIndex = 0;
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].startsWith('import ')) {
          lastImportIndex = i;
        }
      }
      lines.splice(lastImportIndex + 1, 0, dynamicExport);
      fs.writeFileSync(filepath, lines.join('\n'));
    }
  }
}
console.log('Done fixing links and adding dynamic exports.');
