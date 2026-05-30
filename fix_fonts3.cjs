const fs = require('fs');
const file = 'src/pdf-templates/spiritual/SpiritualHeritageTemplate.tsx';
let content = fs.readFileSync(file, 'utf8');

// I will just read all of SpiritualHeritageTemplate.tsx and inject S into the helpers where it's missing, OR I can just move the helpers INSIDE SpiritualHeritageTemplate so they inherit S from the closure! This is much easier!
// Let's move them inside!
content = content.replace("export function SpiritualHeritageTemplate({ quote, fontKey, origin }: { quote: Quote, fontKey?: string, origin?: string }) {", "");

content = content.replace("// ─── MAIN COMPONENT ─────────────────────────────────────────────", 
`// ─── MAIN COMPONENT ─────────────────────────────────────────────
export function SpiritualHeritageTemplate({ quote, fontKey, origin }: { quote: Quote, fontKey?: string, origin?: string }) {
  const isServer = typeof window === 'undefined'
  const getAsset = (path: string) => isServer && origin ? \`\${origin}\${path}\` : path
  const S = createStyles(COLORS, fontKey || 'default');
`);

// The end of the file currently is:
//       </Page>
//     </Document>
//   )
// }
// Which perfectly closes the function since I removed the original `export function...` line!
// I also need to remove `const isServer` and `const getAsset` and `const S = createStyles...` that might already be inside the bottom of the file from my earlier manual replacements.
content = content.replace(/  const isServer = typeof window === 'undefined'\n  const getAsset = \(path: string\) => isServer && origin \? `\$\{origin\}\$\{path\}` : path\n/g, "");

fs.writeFileSync(file, content);
