import { useRef, useEffect, useState, useCallback } from 'react';

interface PlanetData {
  name: string;
  color: string;
  radius: number;
  orbitRadius: number;
  period: number;
  diameter: string;
  distance: string;
  orbitalPeriod: string;
  type: string;
  temp: string;
  hasRings?: boolean;
  angle: number;
  scaledOrbit?: number;
  scaledRadius?: number;
  screenX?: number;
  screenY?: number;
}

const initialPlanets: PlanetData[] = [
  {
    name: 'Меркурий',
    color: '#b5b5b5',
    radius: 3,
    orbitRadius: 60,
    period: 0.24,
    diameter: '4 879 км',
    distance: '57.9 млн км',
    orbitalPeriod: '88 дней',
    type: 'Скалистая планета',
    temp: 'от -180°C до +430°C',
    angle: Math.random() * Math.PI * 2
  },
  {
    name: 'Венера',
    color: '#e8c56d',
    radius: 5,
    orbitRadius: 90,
    period: 0.62,
    diameter: '12 104 км',
    distance: '108.2 млн км',
    orbitalPeriod: '225 дней',
    type: 'Скалистая планета',
    temp: '+462°C',
    angle: Math.random() * Math.PI * 2
  },
  {
    name: 'Земля',
    color: '#4d9de0',
    radius: 5.5,
    orbitRadius: 125,
    period: 1,
    diameter: '12 756 км',
    distance: '149.6 млн км',
    orbitalPeriod: '365.25 дней',
    type: 'Скалистая планета',
    temp: '+15°C (средняя)',
    angle: Math.random() * Math.PI * 2
  },
  {
    name: 'Марс',
    color: '#e07b4d',
    radius: 4,
    orbitRadius: 165,
    period: 1.88,
    diameter: '6 792 км',
    distance: '227.9 млн км',
    orbitalPeriod: '687 дней',
    type: 'Скалистая планета',
    temp: '-63°C (средняя)',
    angle: Math.random() * Math.PI * 2
  },
  {
    name: 'Юпитер',
    color: '#d4a574',
    radius: 14,
    orbitRadius: 230,
    period: 11.86,
    diameter: '142 984 км',
    distance: '778.6 млн км',
    orbitalPeriod: '11.86 лет',
    type: 'Газовый гигант',
    temp: '-110°C',
    angle: Math.random() * Math.PI * 2
  },
  {
    name: 'Сатурн',
    color: '#e8d590',
    radius: 12,
    orbitRadius: 300,
    period: 29.46,
    diameter: '120 536 км',
    distance: '1 433.5 млн км',
    orbitalPeriod: '29.46 лет',
    type: 'Газовый гигант',
    temp: '-140°C',
    hasRings: true,
    angle: Math.random() * Math.PI * 2
  },
  {
    name: 'Уран',
    color: '#7ec8c8',
    radius: 8,
    orbitRadius: 370,
    period: 84.01,
    diameter: '51 118 км',
    distance: '2 872.5 млн км',
    orbitalPeriod: '84.01 лет',
    type: 'Ледяной гигант',
    temp: '-195°C',
    angle: Math.random() * Math.PI * 2
  },
  {
    name: 'Нептун',
    color: '#4466ee',
    radius: 7.5,
    orbitRadius: 430,
    period: 164.8,
    diameter: '49 528 км',
    distance: '4 495.1 млн км',
    orbitalPeriod: '164.8 лет',
    type: 'Ледяной гигант',
    temp: '-200°C',
    angle: Math.random() * Math.PI * 2
  }
];

interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
}

function shadeColor(color: string, percent: number): string {
  let R = parseInt(color.substring(1, 3), 16);
  let G = parseInt(color.substring(3, 5), 16);
  let B = parseInt(color.substring(5, 7), 16);
  R = Math.max(0, Math.min(255, R + percent));
  G = Math.max(0, Math.min(255, G + percent));
  B = Math.max(0, Math.min(255, B + percent));
  return `rgb(${R}, ${G}, ${B})`;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const planetsRef = useRef<PlanetData[]>(JSON.parse(JSON.stringify(initialPlanets)));
  const starsRef = useRef<Star[]>([]);
  const animFrameRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetData | null>(null);
  const [hovering, setHovering] = useState(false);

  const isPlayingRef = useRef(isPlaying);
  const speedRef = useRef(speed);
  const showOrbitsRef = useRef(showOrbits);
  const showLabelsRef = useRef(showLabels);

  useEffect(() => { isPlayingRef.current = isPlaying; }, [isPlaying]);
  useEffect(() => { speedRef.current = speed; }, [speed]);
  useEffect(() => { showOrbitsRef.current = showOrbits; }, [showOrbits]);
  useEffect(() => { showLabelsRef.current = showLabels; }, [showLabels]);

  const generateStars = useCallback(() => {
    const stars: Star[] = [];
    for (let i = 0; i < 300; i++) {
      stars.push({
        x: Math.random() * 2000,
        y: Math.random() * 2000,
        size: Math.random() * 1.5 + 0.5,
        brightness: Math.random()
      });
    }
    starsRef.current = stars;
  }, []);

  const scalePlanets = useCallback((w: number, h: number) => {
    const scale = Math.min(w, h) / 1000;
    planetsRef.current.forEach(planet => {
      planet.scaledOrbit = planet.orbitRadius * scale;
      planet.scaledRadius = Math.max(planet.radius * scale, 2.5);
    });
  }, []);

  const draw = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    const centerX = w / 2;
    const centerY = h / 2;
    const time = timeRef.current;

    // Background
    const bgGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, Math.max(w, h) * 0.7);
    bgGradient.addColorStop(0, '#0a0a2e');
    bgGradient.addColorStop(1, '#000008');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, w, h);

    // Stars
    starsRef.current.forEach(star => {
      const flicker = 0.7 + Math.sin(time * 0.01 + star.brightness * 10) * 0.3;
      ctx.beginPath();
      ctx.arc(star.x % w, star.y % h, star.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 220, 255, ${star.brightness * flicker * 0.6})`;
      ctx.fill();
    });

    // Orbits
    if (showOrbitsRef.current) {
      planetsRef.current.forEach(planet => {
        ctx.beginPath();
        ctx.arc(centerX, centerY, planet.scaledOrbit!, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(60, 80, 120, 0.3)';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      });
    }

    // Sun glow
    const sunGlow = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 50);
    sunGlow.addColorStop(0, 'rgba(255, 220, 50, 1)');
    sunGlow.addColorStop(0.3, 'rgba(255, 180, 0, 0.8)');
    sunGlow.addColorStop(0.6, 'rgba(255, 120, 0, 0.3)');
    sunGlow.addColorStop(1, 'rgba(255, 80, 0, 0)');
    ctx.beginPath();
    ctx.arc(centerX, centerY, 50, 0, Math.PI * 2);
    ctx.fillStyle = sunGlow;
    ctx.fill();

    // Sun core
    const coreGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 22);
    coreGradient.addColorStop(0, '#fff8e0');
    coreGradient.addColorStop(0.5, '#ffdd44');
    coreGradient.addColorStop(1, '#ffaa00');
    ctx.beginPath();
    ctx.arc(centerX, centerY, 22, 0, Math.PI * 2);
    ctx.fillStyle = coreGradient;
    ctx.fill();

    // Sun corona
    const coronaGradient = ctx.createRadialGradient(centerX, centerY, 22, centerX, centerY, 70);
    coronaGradient.addColorStop(0, 'rgba(255, 200, 50, 0.15)');
    coronaGradient.addColorStop(1, 'rgba(255, 150, 0, 0)');
    ctx.beginPath();
    ctx.arc(centerX, centerY, 70, 0, Math.PI * 2);
    ctx.fillStyle = coronaGradient;
    ctx.fill();

    // Planets
    planetsRef.current.forEach(planet => {
      const x = centerX + Math.cos(planet.angle) * planet.scaledOrbit!;
      const y = centerY + Math.sin(planet.angle) * planet.scaledOrbit!;
      planet.screenX = x;
      planet.screenY = y;

      // Planet body with 3D effect
      const shadowGradient = ctx.createRadialGradient(
        x - planet.scaledRadius! * 0.3, y - planet.scaledRadius! * 0.3, 0,
        x, y, planet.scaledRadius!
      );
      shadowGradient.addColorStop(0, planet.color);
      shadowGradient.addColorStop(1, shadeColor(planet.color, -40));
      ctx.beginPath();
      ctx.arc(x, y, planet.scaledRadius!, 0, Math.PI * 2);
      ctx.fillStyle = shadowGradient;
      ctx.fill();

      // Saturn rings
      if (planet.hasRings) {
        ctx.beginPath();
        ctx.ellipse(x, y, planet.scaledRadius! * 2.2, planet.scaledRadius! * 0.5, 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(210, 190, 140, 0.6)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(x, y, planet.scaledRadius! * 1.8, planet.scaledRadius! * 0.4, 0.3, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(190, 170, 120, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Planet glow
      ctx.beginPath();
      ctx.arc(x, y, planet.scaledRadius! + 3, 0, Math.PI * 2);
      const glowGradient = ctx.createRadialGradient(x, y, planet.scaledRadius!, x, y, planet.scaledRadius! + 3);
      glowGradient.addColorStop(0, `${planet.color}33`);
      glowGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGradient;
      ctx.fill();

      // Labels
      if (showLabelsRef.current) {
        ctx.font = '11px Segoe UI, sans-serif';
        ctx.fillStyle = 'rgba(180, 200, 230, 0.7)';
        ctx.textAlign = 'center';
        ctx.fillText(planet.name, x, y - planet.scaledRadius! - 8);
      }
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      scalePlanets(canvas.width, canvas.height);
    };

    resize();
    generateStars();

    const animate = () => {
      if (isPlayingRef.current) {
        timeRef.current += speedRef.current;
        planetsRef.current.forEach(planet => {
          const angularSpeed = (0.02 * speedRef.current) / planet.period;
          planet.angle += angularSpeed;
        });
      }
      draw(ctx, canvas.width, canvas.height);
      animFrameRef.current = requestAnimationFrame(animate);
    };

    animate();
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [draw, generateStars, scalePlanets]);

  const handleCanvasClick = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let clickedPlanet: PlanetData | null = null;
    let minDist = Infinity;

    planetsRef.current.forEach(planet => {
      const dx = mouseX - (planet.screenX || 0);
      const dy = mouseY - (planet.screenY || 0);
      const dist = Math.sqrt(dx * dx + dy * dy);
      const hitRadius = Math.max((planet.scaledRadius || 5) + 10, 15);

      if (dist < hitRadius && dist < minDist) {
        minDist = dist;
        clickedPlanet = planet;
      }
    });

    if (clickedPlanet) {
      setSelectedPlanet(clickedPlanet);
    }
  }, []);

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    let isHovering = false;
    planetsRef.current.forEach(planet => {
      const dx = mouseX - (planet.screenX || 0);
      const dy = mouseY - (planet.screenY || 0);
      const dist = Math.sqrt(dx * dx + dy * dy);
      const hitRadius = Math.max((planet.scaledRadius || 5) + 10, 15);
      if (dist < hitRadius) isHovering = true;
    });
    setHovering(isHovering);
  }, []);

  const handleReset = useCallback(() => {
    planetsRef.current.forEach(planet => {
      planet.angle = Math.random() * Math.PI * 2;
    });
    timeRef.current = 0;
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#000011]">
      <canvas
        ref={canvasRef}
        className="block w-full h-full"
        style={{ cursor: hovering ? 'pointer' : 'default' }}
        onClick={handleCanvasClick}
        onMouseMove={handleCanvasMouseMove}
      />

      {/* Title */}
      <div className="absolute top-5 left-5 z-10">
        <h1 className="text-xl font-light tracking-widest text-[#aaccff]">
          ☀ СОЛНЕЧНАЯ СИСТЕМА
        </h1>
        <p className="text-xs text-[#556688] mt-1">
          Нажмите на планету для получения информации
        </p>
      </div>

      {/* Info Panel */}
      <div
        className={`absolute top-5 right-5 z-10 bg-[rgba(10,10,40,0.9)] backdrop-blur-md p-6 rounded-2xl border border-[rgba(100,140,255,0.3)] shadow-2xl min-w-[280px] transition-all duration-400 ${
          selectedPlanet ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-5 pointer-events-none'
        }`}
      >
        <button
          className="absolute top-3 right-4 text-[#6688aa] text-xl hover:text-white transition-colors bg-transparent border-none cursor-pointer"
          onClick={() => setSelectedPlanet(null)}
        >
          ×
        </button>
        {selectedPlanet && (
          <>
            <h2 className="text-2xl mb-4 flex items-center gap-2.5">
              <span
                className="inline-block w-5 h-5 rounded-full"
                style={{ backgroundColor: selectedPlanet.color }}
              />
              {selectedPlanet.name}
            </h2>
            <InfoRow label="Диаметр" value={selectedPlanet.diameter} />
            <InfoRow label="Расстояние от Солнца" value={selectedPlanet.distance} />
            <InfoRow label="Орбитальный период" value={selectedPlanet.orbitalPeriod} />
            <InfoRow label="Тип" value={selectedPlanet.type} />
            <InfoRow label="Температура поверхности" value={selectedPlanet.temp} />
          </>
        )}
      </div>

      {/* Controls */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 flex items-center gap-4 bg-[rgba(10,10,40,0.85)] backdrop-blur-md px-6 py-3 rounded-full border border-[rgba(100,140,255,0.3)] shadow-2xl">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className={`px-4 py-2 rounded-full text-sm transition-all border cursor-pointer ${
            isPlaying
              ? 'bg-[rgba(60,100,255,0.5)] text-white border-[rgba(100,180,255,0.7)]'
              : 'bg-[rgba(60,100,255,0.2)] text-[#aaccff] border-[rgba(100,140,255,0.4)] hover:bg-[rgba(60,100,255,0.4)] hover:text-white'
          }`}
        >
          {isPlaying ? '⏸ Пауза' : '▶ Воспроизведение'}
        </button>

        <button
          onClick={handleReset}
          className="px-4 py-2 rounded-full text-sm transition-all border cursor-pointer bg-[rgba(60,100,255,0.2)] text-[#aaccff] border-[rgba(100,140,255,0.4)] hover:bg-[rgba(60,100,255,0.4)] hover:text-white"
        >
          ↺ Сброс
        </button>

        <div className="flex items-center gap-2">
          <label className="text-xs text-[#88aadd]">Скорость:</label>
          <input
            type="range"
            min="0.1"
            max="10"
            step="0.1"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-24 accent-[#4488ff]"
          />
          <span className="text-xs text-[#aaccff] min-w-[35px]">{speed.toFixed(1)}x</span>
        </div>

        <button
          onClick={() => setShowOrbits(!showOrbits)}
          className={`px-4 py-2 rounded-full text-sm transition-all border cursor-pointer ${
            showOrbits
              ? 'bg-[rgba(60,100,255,0.5)] text-white border-[rgba(100,180,255,0.7)]'
              : 'bg-[rgba(60,100,255,0.2)] text-[#aaccff] border-[rgba(100,140,255,0.4)] hover:bg-[rgba(60,100,255,0.4)] hover:text-white'
          }`}
        >
          ◯ Орбиты
        </button>

        <button
          onClick={() => setShowLabels(!showLabels)}
          className={`px-4 py-2 rounded-full text-sm transition-all border cursor-pointer ${
            showLabels
              ? 'bg-[rgba(60,100,255,0.5)] text-white border-[rgba(100,180,255,0.7)]'
              : 'bg-[rgba(60,100,255,0.2)] text-[#aaccff] border-[rgba(100,140,255,0.4)] hover:bg-[rgba(60,100,255,0.4)] hover:text-white'
          }`}
        >
          Aa Метки
        </button>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b border-[rgba(100,140,255,0.1)] last:border-b-0">
      <span className="text-[13px] text-[#6688aa]">{label}</span>
      <span className="text-sm text-[#ccddff] font-medium">{value}</span>
    </div>
  );
}
