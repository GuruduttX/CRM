const fs = require('fs');
const file = 'src/pdf-templates/spiritual/SpiritualHeritageTemplate.tsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(
  /\{ from: \/export function SpiritualHeritageTemplate\\\(\\\{ quote, fontKey, origin \\\}: \\\{ quote: Quote, fontKey\\\?: string, origin\\\?: string \\\}\) \\\{/g,
  "{ from: /export function SpiritualHeritageTemplate\\({ quote, fontKey, origin }: { quote: Quote, fontKey\\?: string, origin\\?: string }\\) \\{/, to: \"export function SpiritualHeritageTemplate({ quote, fontKey, origin }: { quote: Quote, fontKey?: string, origin?: string }) {\\n  const S = createStyles(COLORS, fontKey || 'default');\""
);

// Actually, I am writing a fresh script that WILL WORK.
const correctScript = `const fs = require('fs');
const file = 'src/pdf-templates/spiritual/SpiritualHeritageTemplate.tsx';
let content = fs.readFileSync(file, 'utf8');

// We have syntax error on line 21, let's just do simple String replacements instead of Regex for the big chunk to avoid escaping hell.
content = content.replace("export function SpiritualHeritageTemplate({ quote, fontKey, origin }: { quote: Quote, fontKey?: string, origin?: string }) {", "export function SpiritualHeritageTemplate({ quote, fontKey, origin }: { quote: Quote, fontKey?: string, origin?: string }) {\\n  const S = createStyles(COLORS, fontKey || 'default');");

content = content.replace("const CornerOrnament = ({ size = 40 }: { size?: number }) => (", "const CornerOrnament = ({ size = 40, S }: { size?: number, S: any }) => (");
content = content.replace("const LotusDivider = ({ width = 200 }: { width?: number }) => (", "const LotusDivider = ({ width = 200, S }: { width?: number, S: any }) => (");
content = content.replace("const WatermarkPattern = ({ getAsset }: { getAsset: (p: string) => string }) => (", "const WatermarkPattern = ({ getAsset, S }: { getAsset: (p: string) => string, S: any }) => (");
content = content.replace("const PageBorders = ({ getAsset }: { getAsset: (p: string) => string }) => (", "const PageBorders = ({ getAsset, S }: { getAsset: (p: string) => string, S: any }) => (");
content = content.replace("const PageFooter = ({ quote, getAsset }: { quote: Quote, getAsset: (p: string) => string }) => {", "const PageFooter = ({ quote, getAsset, S }: { quote: Quote, getAsset: (p: string) => string, S: any }) => {");
content = content.replace("const SectionHeader = ({ title }: { title: string }) => (", "const SectionHeader = ({ title, S }: { title: string, S: any }) => (");

content = content.replace(/<CornerOrnament size=\{28\} \/>/g, "<CornerOrnament size={28} S={S} />");
content = content.replace(/<CornerOrnament size=\{40\} \/>/g, "<CornerOrnament size={40} S={S} />");
content = content.replace(/<LotusDivider width=\{200\} \/>/g, "<LotusDivider width={200} S={S} />");
content = content.replace(/<LotusDivider width=\{300\} \/>/g, "<LotusDivider width={300} S={S} />");
content = content.replace(/<WatermarkPattern getAsset=\{getAsset\} \/>/g, "<WatermarkPattern getAsset={getAsset} S={S} />");
content = content.replace(/<PageBorders getAsset=\{getAsset\} \/>/g, "<PageBorders getAsset={getAsset} S={S} />");
content = content.replace(/<PageFooter quote=\{quote\} getAsset=\{getAsset\} \/>/g, "<PageFooter quote={quote} getAsset={getAsset} S={S} />");
content = content.replace(/<SectionHeader title=/g, "<SectionHeader S={S} title=");

fs.writeFileSync(file, content);
`;

fs.writeFileSync('fix_fonts2.cjs', correctScript);
