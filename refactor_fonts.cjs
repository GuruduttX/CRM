const fs = require('fs');
const file = 'src/pdf-templates/spiritual/SpiritualHeritageTemplate.tsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/const S = StyleSheet\.create\(\{/g, `const createStyles = (C: typeof COLORS, fontKey: string) => {
  const baseFont = fontKey === 'serif' ? 'Times-Roman' : fontKey === 'courier' ? 'Courier' : 'Helvetica';
  const baseFontBold = fontKey === 'serif' ? 'Times-Bold' : fontKey === 'courier' ? 'Courier-Bold' : 'Helvetica-Bold';
  const baseFontItalic = fontKey === 'serif' ? 'Times-Italic' : fontKey === 'courier' ? 'Courier-Oblique' : 'Helvetica-Oblique';
  
  return StyleSheet.create({`);

content = content.replace(/'Helvetica'/g, 'baseFont');
content = content.replace(/'Helvetica-Bold'/g, 'baseFontBold');
content = content.replace(/'Helvetica-Oblique'/g, 'baseFontItalic');
content = content.replace(/'Helvetica-Oblique-Bold'/g, 'baseFontBold');

// The end of StyleSheet.create is at line 598. It used to be `}` but now it should be `})` which it already was `})` actually.
// Wait, the original was `const S = StyleSheet.create({ ... })`. So if I change it to `return StyleSheet.create({ ... })`, it closes naturally. 
// I need to add a closing `}` for `const createStyles = ...`
content = content.replace(/\n\}\)\n\n\/\/ ─── SHARED: Page border ornaments/g, "\n})\n}\n\n// ─── SHARED: Page border ornaments");

fs.writeFileSync(file, content);
