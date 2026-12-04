import React from 'react';
import { Project } from '../types';

interface ArchitecturalElevationProps {
  variant: Project['visualVariant'] | 'hero-flagship';
  className?: string;
}

export const ArchitecturalElevation: React.FC<ArchitecturalElevationProps> = ({ variant, className = '' }) => {
  const configs: Record<
    string,
    {
      skyTop: string;
      skyBottom: string;
      towerPrimary: string;
      towerShade: string;
      glass: string;
      accent: string;
      floors: number;
      isCommercial?: boolean;
      isDuplex?: boolean;
    }
  > = {
    'hero-flagship': {
      skyTop: '#E2EBF5',
      skyBottom: '#EFF6FF',
      towerPrimary: '#FFFFFF',
      towerShade: '#DCE4EE',
      glass: '#1D3E63',
      accent: '#E06D2B',
      floors: 8,
    },
    'matlab-crest': {
      skyTop: '#E6EEF8',
      skyBottom: '#EFF6FF',
      towerPrimary: '#F7F8FA',
      towerShade: '#D7E0EC',
      glass: '#0B235E',
      accent: '#E06D2B',
      floors: 8,
    },
    'chandpur-commercial': {
      skyTop: '#DCE7F3',
      skyBottom: '#F1F5F9',
      towerPrimary: '#E2E8F0',
      towerShade: '#CBD5E1',
      glass: '#0F2E4D',
      accent: '#C24E14',
      floors: 10,
      isCommercial: true,
    },
    'chandpur-heritage': {
      skyTop: '#E8F0EC',
      skyBottom: '#EFF6FF',
      towerPrimary: '#F6F4EF',
      towerShade: '#DCD8CE',
      glass: '#213B32',
      accent: '#E06D2B',
      floors: 8,
    },
    'matlab-duplex': {
      skyTop: '#EFECE6',
      skyBottom: '#FAF9F6',
      towerPrimary: '#FFFFFF',
      towerShade: '#E5E0D5',
      glass: '#1A2D42',
      accent: '#C24E14',
      floors: 6,
      isDuplex: true,
    },
    'hajiganj-heights': {
      skyTop: '#E3ECF5',
      skyBottom: '#EFF6FF',
      towerPrimary: '#F5F7FA',
      towerShade: '#D4DEE9',
      glass: '#16324F',
      accent: '#E06D2B',
      floors: 8,
    },
    'baburhat-enclave': {
      skyTop: '#E6EDF2',
      skyBottom: '#EFF6FF',
      towerPrimary: '#F9FAFB',
      towerShade: '#D6DFE8',
      glass: '#1B365D',
      accent: '#E06D2B',
      floors: 7,
    },
  };

  const cfg = configs[variant] || configs['matlab-crest'];
  const floorRows = Array.from({ length: cfg.floors });

  return (
    <svg
      viewBox="0 0 640 420"
      className={`w-full h-full object-cover select-none ${className}`}
      role="img"
      aria-label="Architectural Building Elevation Render"
    >
      <defs>
        <linearGradient id={`sky-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={cfg.skyTop} />
          <stop offset="100%" stopColor={cfg.skyBottom} />
        </linearGradient>
        <linearGradient id={`glass-${variant}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={cfg.glass} />
          <stop offset="55%" stopColor="#28517D" />
          <stop offset="100%" stopColor={cfg.glass} />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="640" height="420" fill={`url(#sky-${variant})`} />

      {/* Subtle Architectural Grid Lines */}
      <g stroke="#0B235E" strokeOpacity="0.04" strokeWidth="1">
        <line x1="0" y1="90" x2="640" y2="90" />
        <line x1="0" y1="180" x2="640" y2="180" />
        <line x1="0" y1="270" x2="640" y2="270" />
        <line x1="120" y1="0" x2="120" y2="420" />
        <line x1="520" y1="0" x2="520" y2="420" />
      </g>

      {/* Distant Dhaka City Silhouette */}
      <g fill="#CBD5E1" opacity="0.45">
        <rect x="28" y="210" width="54" height="165" rx="2" />
        <rect x="92" y="245" width="46" height="130" rx="2" />
        <rect x="498" y="220" width="56" height="155" rx="2" />
        <rect x="564" y="255" width="48" height="120" rx="2" />
      </g>

      {/* Ground Plane & Street */}
      <rect x="0" y="370" width="640" height="50" fill="#E2E8F0" />
      <rect x="0" y="366" width="640" height="5" fill="#94A3B8" opacity="0.5" />
      <line x1="0" y1="395" x2="640" y2="395" stroke="#CBD5E1" strokeWidth="1.5" strokeDasharray="16 14" />

      {/* Main Architectural Tower */}
      <g>
        {/* Tower Shadow/Side Wing */}
        <rect
          x="355"
          y={366 - cfg.floors * 26 - 30}
          width="95"
          height={cfg.floors * 26 + 30}
          fill={cfg.towerShade}
          stroke="#0B235E"
          strokeOpacity="0.12"
          strokeWidth="1"
        />

        {/* Tower Main Facade */}
        <rect
          x="185"
          y={366 - cfg.floors * 26 - 42}
          width="176"
          height={cfg.floors * 26 + 42}
          fill={cfg.towerPrimary}
          stroke="#0B235E"
          strokeOpacity="0.18"
          strokeWidth="1.2"
        />

        {/* Rooftop Crown / Pergola */}
        <rect
          x="178"
          y={366 - cfg.floors * 26 - 50}
          width="278"
          height="9"
          fill={cfg.glass}
        />
        <rect
          x="185"
          y={366 - cfg.floors * 26 - 41}
          width="176"
          height="3"
          fill={cfg.accent}
        />

        {/* Rooftop Greenery */}
        <g fill="#3E6B48" opacity="0.85">
          <circle cx="215" cy={366 - cfg.floors * 26 - 54} r="6" />
          <circle cx="228" cy={366 - cfg.floors * 26 - 55} r="7" />
          <circle cx="242" cy={366 - cfg.floors * 26 - 53} r="5" />
          <circle cx="388" cy={366 - cfg.floors * 26 - 34} r="6" />
          <circle cx="402" cy={366 - cfg.floors * 26 - 35} r="7" />
        </g>

        {/* Floor Plates, Windows & Balconies */}
        {floorRows.map((_, idx) => {
          const y = 330 - idx * 26;
          if (cfg.isCommercial) {
            return (
              <g key={idx}>
                <rect
                  x="197"
                  y={y}
                  width="152"
                  height="19"
                  fill={`url(#glass-${variant})`}
                  opacity="0.92"
                />
                <rect
                  x="365"
                  y={y + 2}
                  width="74"
                  height="17"
                  fill={`url(#glass-${variant})`}
                  opacity="0.72"
                />
                {/* Vertical Aluminum Mullions */}
                <line x1="235" y1={y} x2="235" y2={y + 19} stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
                <line x1="273" y1={y} x2="273" y2={y + 19} stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
                <line x1="311" y1={y} x2="311" y2={y + 19} stroke="#FFFFFF" strokeOpacity="0.35" strokeWidth="1" />
                <rect x="185" y={y + 20} width="265" height="2" fill={cfg.accent} opacity="0.45" />
              </g>
            );
          }

          const hasDoubleTerrace = cfg.isDuplex && idx % 2 === 1;
          return (
            <g key={idx}>
              {/* Left Apartment Window Bay */}
              <rect
                x="198"
                y={y}
                width="62"
                height="18"
                rx="1"
                fill={`url(#glass-${variant})`}
              />
              {/* Right Balcony / Terrace Bay */}
              <rect
                x="272"
                y={y}
                width={hasDoubleTerrace ? 88 : 76}
                height="18"
                rx="1"
                fill={`url(#glass-${variant})`}
                opacity="0.88"
              />
              {/* Tempered Glass Balcony Railing */}
              <rect
                x="270"
                y={y + 11}
                width={hasDoubleTerrace ? 92 : 80}
                height="8"
                fill="#93C5FD"
                fillOpacity="0.32"
                stroke={cfg.accent}
                strokeWidth="0.9"
              />
              {/* Side Wing Windows */}
              <rect
                x="370"
                y={y + 1}
                width="64"
                height="16"
                rx="1"
                fill={`url(#glass-${variant})`}
                opacity="0.76"
              />
              {/* Balcony Planter Accent on Alternate Floors */}
              {idx % 2 === 0 && (
                <g fill="#467652">
                  <circle cx="282" cy={y + 10} r="3.5" />
                  <circle cx="290" cy={y + 10} r="3" />
                </g>
              )}
              {/* Horizontal Slab Edge */}
              <rect x="185" y={y + 20} width="176" height="2.2" fill="#CBD5E1" />
            </g>
          );
        })}

        {/* Double-Height Ground Lobby & Canopy */}
        <rect x="196" y="334" width="154" height="32" fill="#0B235E" />
        <rect x="208" y="340" width="52" height="26" fill="#FDE68A" fillOpacity="0.24" stroke="#E06D2B" strokeWidth="1" />
        <rect x="272" y="340" width="66" height="26" fill="#FDE68A" fillOpacity="0.2" stroke="#E06D2B" strokeWidth="1" />
        {/* Entrance Canopy */}
        <polygon points="175,334 366,334 358,327 183,327" fill={cfg.accent} />
      </g>

      {/* Street Trees & Landscape */}
      <g>
        <rect x="118" y="342" width="4" height="24" fill="#64748B" />
        <circle cx="120" cy="332" r="16" fill="#3B6E4C" />
        <circle cx="130" cy="336" r="11" fill="#4C845E" />

        <rect x="488" y="344" width="4" height="22" fill="#64748B" />
        <circle cx="490" cy="334" r="15" fill="#3B6E4C" />
        <circle cx="479" cy="339" r="10" fill="#4C845E" />
      </g>
    </svg>
  );
};

export const ArchitecturalFloorPlan: React.FC<{ projectName: string; sizeSqFt: number }> = ({
  projectName,
  sizeSqFt,
}) => {
  return (
    <div className="bg-[#0B235E] text-white p-5 rounded-lg border border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b border-white/15 text-xs">
        <span className="font-medium text-[#F6A45D]">{projectName} — আদর্শ ফ্লোর প্ল্যান লেআউট</span>
        <span className="font-mono-tabular text-slate-300">আয়তন: {sizeSqFt.toLocaleString()} বর্গফুট · উত্তর ↗</span>
      </div>
      <svg
        viewBox="0 0 600 340"
        className="w-full h-auto"
        role="img"
        aria-label="Architectural Floor Plan Blueprint"
      >
        {/* Blueprint Grid */}
        <defs>
          <pattern id="bp-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#FFFFFF" strokeOpacity="0.06" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="600" height="340" fill="url(#bp-grid)" />

        {/* Outer Structural Wall */}
        <rect x="40" y="30" width="520" height="270" fill="#102C49" stroke="#F6A45D" strokeWidth="2.5" />

        {/* Master Bedroom */}
        <rect x="40" y="30" width="165" height="125" fill="none" stroke="#93C5FD" strokeWidth="1.2" />
        <text x="122" y="88" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">মাস্টার বেডরুম</text>
        <text x="122" y="106" textAnchor="middle" fill="#93C5FD" fontSize="9.5">15&apos;-0&quot; x 13&apos;-6&quot;</text>

        {/* Master Bath */}
        <rect x="40" y="155" width="82" height="65" fill="#15375A" stroke="#93C5FD" strokeWidth="1" />
        <text x="81" y="191" textAnchor="middle" fill="#CBD5E1" fontSize="9.5">মাস্টার বাথ</text>

        {/* Balcony South */}
        <rect x="40" y="220" width="125" height="80" fill="#0D253E" stroke="#F6A45D" strokeDasharray="4 3" strokeWidth="1.2" />
        <text x="102" y="263" textAnchor="middle" fill="#F6A45D" fontSize="10">সাউথ বারান্দা</text>

        {/* Living & Dining Center */}
        <rect x="205" y="30" width="185" height="200" fill="none" stroke="#93C5FD" strokeWidth="1.2" />
        <text x="297" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="600">ফরমাল লিভিং ও ডাইনিং</text>
        <text x="297" y="132" textAnchor="middle" fill="#93C5FD" fontSize="10">24&apos;-6&quot; x 18&apos;-0&quot;</text>

        {/* Foyer / Entrance */}
        <rect x="205" y="230" width="110" height="70" fill="#15375A" stroke="#93C5FD" strokeWidth="1" />
        <text x="260" y="268" textAnchor="middle" fill="#E2E8F0" fontSize="10">প্রবেশ ফয়েয়ার</text>

        {/* Kitchen & Utility */}
        <rect x="315" y="230" width="75" height="70" fill="none" stroke="#93C5FD" strokeWidth="1" />
        <text x="352" y="268" textAnchor="middle" fill="#E2E8F0" fontSize="10">কিচেন</text>

        {/* Bedroom 2 */}
        <rect x="390" y="30" width="170" height="130" fill="none" stroke="#93C5FD" strokeWidth="1.2" />
        <text x="475" y="92" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">চাইল্ড / গেস্ট বেড-২</text>
        <text x="475" y="110" textAnchor="middle" fill="#93C5FD" fontSize="9.5">13&apos;-6&quot; x 12&apos;-0&quot;</text>

        {/* Bedroom 3 */}
        <rect x="390" y="160" width="170" height="140" fill="none" stroke="#93C5FD" strokeWidth="1.2" />
        <text x="475" y="226" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="600">বেডরুম-৩ (ফ্যামিলি)</text>
        <text x="475" y="244" textAnchor="middle" fill="#93C5FD" fontSize="9.5">13&apos;-6&quot; x 12&apos;-6&quot;</text>

        {/* Dimension Annotations */}
        <line x1="40" y1="318" x2="560" y2="318" stroke="#F6A45D" strokeWidth="1" />
        <text x="300" y="332" textAnchor="middle" fill="#F6A45D" fontSize="9.5">প্রস্থ: ৫৪&apos;-০&quot; · পৌরসভা ও বিএনবিসি সেটব্যাক অনুসৃত</text>
      </svg>
    </div>
  );
};

export const GallerySceneVisual: React.FC<{ scene: string }> = ({ scene }) => {
  if (scene.startsWith('elevation-')) {
    const map: Record<string, Project['visualVariant']> = {
      'elevation-1': 'matlab-crest',
      'elevation-2': 'chandpur-commercial',
      'elevation-3': 'matlab-duplex',
    };
    return <ArchitecturalElevation variant={map[scene] || 'matlab-crest'} />;
  }

  const isPiling = scene === 'progress-piling';
  const isSuper = scene === 'progress-superstructure';
  const isFinishing = scene === 'progress-finishing';
  const isLobby = scene === 'handover-lobby';
  const isKeys = scene === 'handover-keys';

  return (
    <svg viewBox="0 0 640 420" className="w-full h-full object-cover select-none" role="img" aria-label={scene}>
      <rect width="640" height="420" fill={isLobby || isKeys ? '#F4F1EA' : '#EDF2F7'} />
      {isPiling && (
        <g>
          <rect x="0" y="320" width="640" height="100" fill="#CBD5E1" />
          {/* Rotary Rig Crane */}
          <rect x="170" y="70" width="16" height="250" fill="#E06D2B" />
          <rect x="155" y="295" width="90" height="28" rx="4" fill="#0B235E" />
          <line x1="186" y1="80" x2="320" y2="170" stroke="#0B235E" strokeWidth="4" />
          <rect x="312" y="170" width="16" height="150" fill="#475569" />
          {/* Rebar Cages */}
          <g stroke="#334155" strokeWidth="2" fill="none">
            <rect x="390" y="250" width="48" height="70" />
            <line x1="402" y1="250" x2="402" y2="320" />
            <line x1="414" y1="250" x2="414" y2="320" />
            <line x1="426" y1="250" x2="426" y2="320" />
            <line x1="390" y1="270" x2="438" y2="270" />
            <line x1="390" y1="295" x2="438" y2="295" />
          </g>
        </g>
      )}
      {isSuper && (
        <g>
          <rect x="0" y="340" width="640" height="80" fill="#CBD5E1" />
          {/* Concrete Skeleton Structure */}
          <rect x="160" y="110" width="280" height="230" fill="#FFFFFF" stroke="#0B235E" strokeWidth="2" />
          {[0, 1, 2, 3, 4].map((row) => (
            <g key={row}>
              <rect x="160" y={110 + row * 46} width="280" height="8" fill="#64748B" />
              <line x1="230" y1={118 + row * 46} x2="230" y2={156 + row * 46} stroke="#334155" strokeWidth="5" />
              <line x1="300" y1={118 + row * 46} x2="300" y2={156 + row * 46} stroke="#334155" strokeWidth="5" />
              <line x1="370" y1={118 + row * 46} x2="370" y2={156 + row * 46} stroke="#334155" strokeWidth="5" />
            </g>
          ))}
          {/* Tower Crane */}
          <rect x="495" y="45" width="12" height="295" fill="#E06D2B" />
          <rect x="275" y="55" width="265" height="10" fill="#E06D2B" />
          <line x1="501" y1="45" x2="280" y2="55" stroke="#0B235E" strokeWidth="1.5" />
        </g>
      )}
      {isFinishing && (
        <g>
          <rect x="0" y="340" width="640" height="80" fill="#E2E8F0" />
          <rect x="140" y="90" width="360" height="250" fill="#EFF6FF" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="140" y="90" width="180" height="250" fill="#DCE4EE" />
          <rect x="175" y="130" width="95" height="65" fill="#0B235E" opacity="0.85" />
          <rect x="355" y="130" width="110" height="65" fill="#93C5FD" opacity="0.5" stroke="#0B235E" strokeWidth="1.5" />
          <rect x="175" y="230" width="95" height="65" fill="#0B235E" opacity="0.85" />
          <rect x="355" y="230" width="110" height="65" fill="#93C5FD" opacity="0.5" stroke="#0B235E" strokeWidth="1.5" />
          {/* Scaffolding */}
          <line x1="125" y1="100" x2="125" y2="340" stroke="#E06D2B" strokeWidth="2.5" />
          <line x1="515" y1="100" x2="515" y2="340" stroke="#E06D2B" strokeWidth="2.5" />
          <line x1="125" y1="210" x2="515" y2="210" stroke="#E06D2B" strokeWidth="2" />
        </g>
      )}
      {isLobby && (
        <g>
          {/* Double-Height Marble Lobby */}
          <rect x="60" y="40" width="520" height="320" fill="#FAF8F3" stroke="#D6CFC2" strokeWidth="1.5" />
          <rect x="120" y="90" width="140" height="220" fill="#0B235E" />
          <rect x="290" y="90" width="230" height="220" fill="#E7E1D4" />
          {/* Reception Desk */}
          <rect x="310" y="245" width="190" height="65" fill="#0B235E" />
          <rect x="310" y="245" width="190" height="6" fill="#E06D2B" />
          {/* Warm Pendant Lights */}
          <line x1="200" y1="40" x2="200" y2="115" stroke="#E06D2B" strokeWidth="1.5" />
          <circle cx="200" cy="122" r="12" fill="#FDE68A" stroke="#E06D2B" strokeWidth="1.5" />
          <line x1="405" y1="40" x2="405" y2="105" stroke="#E06D2B" strokeWidth="1.5" />
          <circle cx="405" cy="112" r="12" fill="#FDE68A" stroke="#E06D2B" strokeWidth="1.5" />
        </g>
      )}
      {(isKeys || scene === 'handover-rooftop') && (
        <g>
          <rect x="0" y="290" width="640" height="130" fill="#DCE5DF" />
          <rect x="90" y="75" width="460" height="215" rx="6" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          {isKeys ? (
            <g>
              <circle cx="320" cy="165" r="46" fill="#0B235E" />
              <circle cx="305" cy="165" r="14" fill="none" stroke="#F6A45D" strokeWidth="4" />
              <line x1="319" y1="165" x2="352" y2="165" stroke="#F6A45D" strokeWidth="4" />
              <line x1="340" y1="165" x2="340" y2="177" stroke="#F6A45D" strokeWidth="4" />
              <line x1="350" y1="165" x2="350" y2="174" stroke="#F6A45D" strokeWidth="4" />
              <text x="320" y="245" textAnchor="middle" fill="#0B235E" fontSize="15" fontWeight="600">
                আস্থার সাথে চাবি হস্তান্তর সম্পন্ন
              </text>
            </g>
          ) : (
            <g>
              {/* Rooftop Garden Pergola */}
              <rect x="130" y="130" width="380" height="12" fill="#0B235E" />
              <rect x="150" y="142" width="10" height="148" fill="#E06D2B" />
              <rect x="480" y="142" width="10" height="148" fill="#E06D2B" />
              <circle cx="235" cy="255" r="28" fill="#3B6E4C" />
              <circle cx="268" cy="262" r="22" fill="#4C845E" />
              <circle cx="405" cy="258" r="26" fill="#3B6E4C" />
              <rect x="295" y="250" width="65" height="25" rx="3" fill="#0B235E" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
};
