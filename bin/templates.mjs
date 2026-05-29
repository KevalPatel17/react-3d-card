// ─── Shape clip-path / polygon helpers ──────────────────────────────────────

function getShapeCSS(shape, width, height) {
  switch (shape) {
    case 'circle':
      return `border-radius: 50%;`;
    case 'hexagon': {
      return `clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);`;
    }
    case 'diamond':
      return `clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);`;
    case 'triangle':
      return `clip-path: polygon(50% 0%, 100% 100%, 0% 100%);`;
    case 'star':
      return `clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);`;
    case 'square':
    default:
      return `border-radius: 16px;`;
  }
}

// ─── Tilt / parallax mouse-handler (injected into component) ────────────────

function getTiltHandler(language) {
  const isTS = language === 'typescript';
  return isTS
    ? `
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = \`perspective(600px) rotateX(\${(-y * 20).toFixed(2)}deg) rotateY(\${(x * 20).toFixed(2)}deg) scale(1.04)\`;
    const shine = card.querySelector<HTMLElement>('.card3d__shine');
    if (shine) {
      shine.style.opacity = '0.18';
      shine.style.background = \`radial-gradient(circle at \${(x + 0.5) * 100}% \${(y + 0.5) * 100}%, rgba(255,255,255,0.55), transparent 65%)\`;
    }
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(600px) rotateX(0deg) rotateY(0deg) scale(1)';
    const shine = card.querySelector<HTMLElement>('.card3d__shine');
    if (shine) shine.style.opacity = '0';
  };`
    : `
  const handleMouseMove = (e) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = \`perspective(600px) rotateX(\${(-y * 20).toFixed(2)}deg) rotateY(\${(x * 20).toFixed(2)}deg) scale(1.04)\`;
    const shine = card.querySelector('.card3d__shine');
    if (shine) {
      shine.style.opacity = '0.18';
      shine.style.background = \`radial-gradient(circle at \${(x + 0.5) * 100}% \${(y + 0.5) * 100}%, rgba(255,255,255,0.55), transparent 65%)\`;
    }
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = 'perspective(600px) rotateX(0deg) rotateY(0deg) scale(1)';
    const shine = card.querySelector('.card3d__shine');
    if (shine) shine.style.opacity = '0';
  };`;
}

// ─── Single card component ───────────────────────────────────────────────────

function generateSingleCard(opts) {
  const { shape, width, height, language } = opts;
  const isTS = language === 'typescript';
  const ext = isTS ? 'tsx' : 'jsx';
  const refType = isTS ? `useRef<HTMLDivElement>(null)` : `useRef(null)`;

  return `import { useRef } from 'react';
import './Card3DShape.css';
${isTS ? `
interface Card3DShapeProps {
  title?: string;
  subtitle?: string;
  children?: React.ReactNode;
}
` : ''}
export function Card3DShape(${isTS ? '{ title = "3D Card", subtitle = "Hover me", children }: Card3DShapeProps' : '{ title = "3D Card", subtitle = "Hover me", children }'}) {
  const cardRef = ${refType};
${getTiltHandler(language)}

  return (
    <div className="card3d__wrapper">
      <div
        ref={cardRef}
        className="card3d__card card3d__shape--${shape}"
        style={{ width: ${width}, height: ${height} }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div className="card3d__shine" />
        <div className="card3d__content">
          <h2 className="card3d__title">{title}</h2>
          <p className="card3d__subtitle">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
`;
}

// ─── Grid card component ─────────────────────────────────────────────────────

function generateGridCard(opts) {
  const { shape, width, height, gridCols, gridRows, language } = opts;
  const isTS = language === 'typescript';
  const count = gridCols * gridRows;
  const refType = isTS ? `useRef<HTMLDivElement>(null)` : `useRef(null)`;

  const itemsType = isTS
    ? `\ninterface CardItem {\n  id: number;\n  title: string;\n  subtitle: string;\n}\n`
    : '';

  const defaultItems = Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    title: `Card ${i + 1}`,
    subtitle: `Subtitle ${i + 1}`,
  }));

  return `import { useRef } from 'react';
import './Card3DGrid.css';
${itemsType}
const DEFAULT_ITEMS${isTS ? ': CardItem[]' : ''} = ${JSON.stringify(defaultItems, null, 2)};
${isTS ? `
interface Card3DGridProps {
  items?: CardItem[];
}
` : ''}
function Card3DItem(${isTS ? '{ item }: { item: CardItem }' : '{ item }'}) {
  const cardRef = ${refType};
${getTiltHandler(language)}

  return (
    <div
      ref={cardRef}
      className="card3d__card card3d__shape--${shape}"
      style={{ width: ${width}, height: ${height} }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="card3d__shine" />
      <div className="card3d__content">
        <h2 className="card3d__title">{item.title}</h2>
        <p className="card3d__subtitle">{item.subtitle}</p>
      </div>
    </div>
  );
}

export function Card3DGrid(${isTS ? '{ items = DEFAULT_ITEMS }: Card3DGridProps' : '{ items = DEFAULT_ITEMS }'}) {
  return (
    <div
      className="card3d__grid"
      style={{ gridTemplateColumns: \`repeat(${gridCols}, auto)\` }}
    >
      {items.map((item) => (
        <Card3DItem key={item.id} item={item} />
      ))}
    </div>
  );
}
`;
}

// ─── CSS generator ───────────────────────────────────────────────────────────

export function generateCSS(opts) {
  const { shape, width, height, layout } = opts;
  const shapeCSS = getShapeCSS(shape, width, height);
  const isGrid = layout === 'grid';

  return `/* Card3D — generated by create-3d-card */

.card3d__wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px;
}

.card3d__card {
  position: relative;
  ${shapeCSS}
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  border: 1px solid rgba(124, 111, 255, 0.35);
  cursor: pointer;
  transition: transform 0.12s ease-out, box-shadow 0.12s ease-out;
  will-change: transform;
  overflow: hidden;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.card3d__card:hover {
  box-shadow: 0 20px 60px rgba(124, 111, 255, 0.3), 0 8px 32px rgba(0, 0, 0, 0.5);
}

.card3d__shine {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s ease;
  z-index: 2;
  ${shapeCSS}
}

.card3d__content {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  padding: 24px;
  text-align: center;
}

.card3d__title {
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 20px;
  font-weight: 600;
  color: #e8e8ff;
  margin: 0 0 8px;
  letter-spacing: -0.01em;
}

.card3d__subtitle {
  font-family: system-ui, -apple-system, sans-serif;
  font-size: 13px;
  color: rgba(200, 200, 230, 0.6);
  margin: 0;
}

/* Shape variant — applied via className */
.card3d__shape--square  { border-radius: 16px; }
.card3d__shape--circle  { border-radius: 50%; }
.card3d__shape--hexagon { clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%); }
.card3d__shape--diamond { clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%); }
.card3d__shape--triangle{ clip-path: polygon(50% 0%, 100% 100%, 0% 100%); }
.card3d__shape--star    { clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); }

${isGrid ? `
/* Grid layout */
.card3d__grid {
  display: grid;
  gap: 24px;
  padding: 40px;
  justify-items: center;
  align-items: center;
}
` : ''}
`;
}

// ─── Index generator ─────────────────────────────────────────────────────────

export function generateIndex(layout) {
  const name = layout === 'single' ? 'Card3DShape' : 'Card3DGrid';
  const file = layout === 'single' ? 'Card3DShape' : 'Card3DGrid';
  return `export { ${name} } from './${file}';\n`;
}

// ─── Main component TSX/JSX generator ────────────────────────────────────────

export function generateComponentTSX(opts) {
  if (opts.layout === 'grid') {
    return generateGridCard(opts);
  }
  return generateSingleCard(opts);
}
