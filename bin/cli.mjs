#!/usr/bin/env node

// [ignoring loop detection]

import prompts from 'prompts';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { generateComponentTSX, generateCSS, generateIndex } from './templates.mjs';

// ─── dirname for ESM ────────────────────────────────────────────────────────
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── Read package version ───────────────────────────────────────────────────
const pkgPath = path.join(__dirname, '..', 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
const VERSION = pkg.version || '0.1.0';

// ─── Colors (ANSI escape codes — zero dependencies) ────────────────────────
const c = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  cyanBright: '\x1b[96m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  magenta: '\x1b[35m',
  red: '\x1b[31m',
  white: '\x1b[97m',
  gray: '\x1b[90m',
};

// Rainbow colors for text animation
const RAINBOW = [
  '\x1b[38;5;196m', // Red
  '\x1b[38;5;202m', // Orange
  '\x1b[38;5;220m', // Yellow
  '\x1b[38;5;82m',  // Green
  '\x1b[38;5;39m',  // Blue
  '\x1b[38;5;93m',  // Violet
  '\x1b[38;5;163m', // Pink
];

// Blocky 3D title lines
const BANNER_LINES = [
  `  ██████╗    ██████╗          ██████╗   █████╗   ██████╗   ██████╗`,
  `  ╚════██╗   ██╔══██╗        ██╔════╝  ██╔══██╗  ██╔══██╗  ██╔══██╗`,
  `   █████╔╝   ██║  ██║  ███╗  ██║       ███████║  ██████╔╝  ██║  ██║`,
  `   ╚════██╗  ██║  ██║  ╚══╝  ██║       ██╔══██║  ██╔══██╗  ██║  ██║`,
  `  ██████╔╝   ██████╔╝        ╚██████╗  ██║  ██║  ██║  ██║  ██████╔╝`,
  `  ╚═════╝    ╚═════╝          ╚═════╝  ╚═╝  ╚═╝  ╚═╝  ╚═╝  ╚═════╝`
];

// ─── Print static banner instantly (no animation loop) ──────────────────────
async function playAnimatedBanner() {
  // Clear viewport and scrollback buffer
  process.stdout.write('\x1b[H\x1b[2J\x1b[3J');
  console.log('');

  // Print title banner lines
  for (let lIdx = 0; lIdx < BANNER_LINES.length; lIdx++) {
    const bannerLine = BANNER_LINES[lIdx] || '';
    console.log(`  ${c.cyanBright}${c.bold}${bannerLine}${c.reset}`);
  }

  // Print metadata and description lines underneath
  console.log(`                                                         ${c.gray}v${VERSION}${c.reset}`);
  console.log('');
  console.log(`    ${c.yellow}🚀 Generate customizable 3D parallax tilt cards in seconds!${c.reset}`);
  console.log(`    ${c.green}✨ Choose a language, shape, layout, size, and output path.${c.reset}`);
  console.log('');
}

// ─── Detect best output path ────────────────────────────────────────────────
function detectOutputPath() {
  const cwd = process.cwd();
  const srcComponents = path.join(cwd, 'src', 'components');
  const components = path.join(cwd, 'components');

  if (fs.existsSync(srcComponents)) {
    return path.join(srcComponents, 'Card3D');
  }
  if (fs.existsSync(components)) {
    return path.join(components, 'Card3D');
  }
  return path.join(cwd, 'src', 'components', 'Card3D');
}

// ─── Main ───────────────────────────────────────────────────────────────────
async function main() {
  // Run the combined animation loop
  await playAnimatedBanner();

  // Abort handler — clean exit on Ctrl+C
  const onCancel = () => {
    console.log(`\n${c.red}  ✖ Cancelled.${c.reset}\n`);
    process.exit(0);
  };

  // ── Step 1: Language selection ────────────────────────────────────────────
  const { language } = await prompts(
    {
      type: 'select',
      name: 'language',
      message: 'Select Language target:',
      choices: [
        { title: 'TypeScript (.tsx)', value: 'typescript' },
        { title: 'JavaScript (.jsx)', value: 'javascript' },
      ],
      initial: 0,
    },
    { onCancel }
  );

  // ── Step 2: Shape selection ───────────────────────────────────────────────
  const { shape } = await prompts(
    {
      type: 'select',
      name: 'shape',
      message: 'Select 3D Shape geometry:',
      choices: [
        { title: '■  Square', value: 'square' },
        { title: '●  Circle', value: 'circle' },
        { title: '⬡  Hexagon', value: 'hexagon' },
        { title: '◆  Diamond', value: 'diamond' },
        { title: '▲  Triangle', value: 'triangle' },
        { title: '★  Star', value: 'star' },
      ],
      initial: 0,
    },
    { onCancel }
  );

  // ── Step 3: Size selection ────────────────────────────────────────────────
  const { sizePreset } = await prompts(
    {
      type: 'select',
      name: 'sizePreset',
      message: 'Select Card Dimension:',
      choices: [
        { title: 'Small   (200 × 200)', value: 'small' },
        { title: 'Medium  (300 × 300)', value: 'medium' },
        { title: 'Large   (400 × 400)', value: 'large' },
        { title: 'Custom Custom Custom', value: 'custom' },
      ],
      initial: 1,
    },
    { onCancel }
  );

  let width, height;

  if (sizePreset === 'custom') {
    const customSize = await prompts(
      [
        {
          type: 'number',
          name: 'width',
          message: 'Enter width (px)',
          initial: 300,
          min: 50,
          max: 1200,
        },
        {
          type: 'number',
          name: 'height',
          message: 'Enter height (px)',
          initial: 300,
          min: 50,
          max: 1200,
        },
      ],
      { onCancel }
    );
    width = customSize.width;
    height = customSize.height;
  } else {
    const sizes = { small: 200, medium: 300, large: 400 };
    width = sizes[sizePreset];
    height = sizes[sizePreset];
  }

  // ── Step 4: Layout mode ───────────────────────────────────────────────────
  const { layout } = await prompts(
    {
      type: 'select',
      name: 'layout',
      message: 'Select Layout structure:',
      choices: [
        { title: '🃏  Single Card', value: 'single' },
        { title: '▦   Grid (Multiple Cards)', value: 'grid' },
      ],
      initial: 0,
    },
    { onCancel }
  );

  let gridCols = 1,
    gridRows = 1;

  if (layout === 'grid') {
    const { gridPreset } = await prompts(
      {
        type: 'select',
        name: 'gridPreset',
        message: 'Select Grid template:',
        choices: [
          { title: '2 × 2  (4 cards)', value: '2x2' },
          { title: '3 × 3  (9 cards)', value: '3x3' },
          { title: '4 × 4  (16 cards)', value: '4x4' },
          { title: 'Custom', value: 'custom' },
        ],
        initial: 1,
      },
      { onCancel }
    );

    if (gridPreset === 'custom') {
      const customGrid = await prompts(
        [
          {
            type: 'number',
            name: 'cols',
            message: 'Number of columns',
            initial: 3,
            min: 1,
            max: 10,
          },
          {
            type: 'number',
            name: 'rows',
            message: 'Number of rows',
            initial: 3,
            min: 1,
            max: 10,
          },
        ],
        { onCancel }
      );
      gridCols = customGrid.cols;
      gridRows = customGrid.rows;
    } else {
      const [cols, rows] = gridPreset.split('x').map(Number);
      gridCols = cols;
      gridRows = rows;
    }
  }

  // ── Step 5: Output path ───────────────────────────────────────────────────
  const defaultPath = detectOutputPath();
  const relativePath = path.relative(process.cwd(), defaultPath) || defaultPath;

  const { outputPath } = await prompts(
    {
      type: 'text',
      name: 'outputPath',
      message: 'Output destination path:',
      initial: `./${relativePath.replace(/\\/g, '/')}`,
    },
    { onCancel }
  );

  const resolvedPath = path.resolve(process.cwd(), outputPath);

  // ── Summary ───────────────────────────────────────────────────────────────
  console.log('');
  console.log(`${c.cyan}${c.bold}  ┌─ Configuration Summary ─────────────┐${c.reset}`);
  console.log(`${c.cyan}  │${c.reset}  Language: ${c.white}${c.bold}${language === 'typescript' ? 'TypeScript (.tsx)' : 'JavaScript (.jsx)'}${c.reset}`);
  console.log(`${c.cyan}  │${c.reset}  Shape:    ${c.white}${c.bold}${shape}${c.reset}`);
  console.log(`${c.cyan}  │${c.reset}  Size:     ${c.white}${c.bold}${width} × ${height}px${c.reset}`);
  console.log(
    `${c.cyan}  │${c.reset}  Layout:   ${c.white}${c.bold}${layout === 'single' ? 'Single Card' : `Grid ${gridCols}×${gridRows} (${gridCols * gridRows} cards)`}${c.reset}`
  );
  console.log(`${c.cyan}  │${c.reset}  Path:     ${c.white}${c.bold}${resolvedPath}${c.reset}`);
  console.log(`${c.cyan}${c.bold}  └───────────────────────────────────────┘${c.reset}`);
  console.log('');

  const { confirm } = await prompts(
    {
      type: 'confirm',
      name: 'confirm',
      message: 'Generate files?',
      initial: true,
    },
    { onCancel }
  );

  if (!confirm) {
    console.log(`\n${c.red}  ✖ Cancelled.${c.reset}\n`);
    process.exit(0);
  }

  // ── Step 6: Generate files ────────────────────────────────────────────────
  const templateOpts = { shape, width, height, layout, gridCols, gridRows, language };

  const componentName = layout === 'single' ? 'Card3DShape' : 'Card3DGrid';
  const cssName = layout === 'single' ? 'Card3DShape.css' : 'Card3DGrid.css';

  const ext = language === 'typescript' ? 'tsx' : 'jsx';
  const idxExt = language === 'typescript' ? 'ts' : 'js';

  const tsxContent = generateComponentTSX(templateOpts);
  const cssContent = generateCSS(templateOpts);
  const indexContent = generateIndex(layout);

  // Create directory
  fs.mkdirSync(resolvedPath, { recursive: true });

  // Write files
  const tsxPath = path.join(resolvedPath, `${componentName}.${ext}`);
  const cssPath = path.join(resolvedPath, cssName);
  const indexPath = path.join(resolvedPath, `index.${idxExt}`);

  fs.writeFileSync(tsxPath, tsxContent, 'utf-8');
  fs.writeFileSync(cssPath, cssContent, 'utf-8');
  fs.writeFileSync(indexPath, indexContent, 'utf-8');

  // ── Success output ────────────────────────────────────────────────────────
  const relTsx = path.relative(process.cwd(), tsxPath).replace(/\\/g, '/');
  const relCss = path.relative(process.cwd(), cssPath).replace(/\\/g, '/');
  const relIdx = path.relative(process.cwd(), indexPath).replace(/\\/g, '/');
  const relDir = path.relative(process.cwd(), resolvedPath).replace(/\\/g, '/');

  console.log('');
  console.log(`${c.green}${c.bold}  ✔ Generated 3 files:${c.reset}`);
  console.log(`  ${c.dim}→${c.reset} ${relTsx}`);
  console.log(`  ${c.dim}→${c.reset} ${relCss}`);
  console.log(`  ${c.dim}→${c.reset} ${relIdx}`);

  console.log('');
  console.log(`${c.green}${c.bold}  ✨ All done!${c.reset} Just import and use in your App:`);
  console.log('');
  console.log(`${c.cyan}  import { ${componentName} } from './${relDir}';${c.reset}`);
  console.log('');
  console.log(`${c.cyan}  function App() {${c.reset}`);
  console.log(`${c.cyan}    return <${componentName} />;${c.reset}`);
  console.log(`${c.cyan}  }${c.reset}`);
  console.log('');
  console.log(`${c.dim}  No extra dependencies needed — the component is self-contained!${c.reset}`);
  console.log('');
}

main().catch((err) => {
  console.error(`${c.red}Error: ${err.message}${c.reset}`);
  process.exit(1);
});
