import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass, Eye, Map } from 'lucide-react';
import { CAFE_INFO, LUNAR_VIEWS } from '../data/cafeData';
import { LunarSectorMap } from './artwork/LunarSectorMap';
import styles from './Cafe360Tour.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

class TourWebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function buildProceduralPanorama(mode) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // Sky / Dome Upper Hemisphere
  const skyGrad = ctx.createLinearGradient(0, 0, 0, H * 0.56);
  if (mode === 'dome') {
    skyGrad.addColorStop(0, '#0D0E12');
    skyGrad.addColorStop(0.55, '#191817');
    skyGrad.addColorStop(1, '#26211D');
  } else {
    skyGrad.addColorStop(0, '#05060A');
    skyGrad.addColorStop(0.65, '#111420');
    skyGrad.addColorStop(1, '#1E1D1B');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H * 0.56);

  // Stars & Constellations
  for (let i = 0; i < 260; i += 1) {
    const sx = (i * 197.3) % W;
    const sy = ((i * 89.7) % (H * 0.42)) + 16;
    const sr = (i % 4) * 0.55 + 0.7;
    ctx.fillStyle = i % 9 === 0 ? '#E59A3C' : '#F2EFE9';
    ctx.globalAlpha = 0.45 + (i % 5) * 0.11;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Glowing Blue-Marble Earth in the Sky
  const ex = mode === 'dome' ? 1480 : 1240;
  const ey = 210;
  const earthGlow = ctx.createRadialGradient(ex, ey, 35, ex, ey, 95);
  earthGlow.addColorStop(0, 'rgba(96, 165, 250, 0.55)');
  earthGlow.addColorStop(1, 'transparent');
  ctx.fillStyle = earthGlow;
  ctx.beginPath();
  ctx.arc(ex, ey, 95, 0, Math.PI * 2);
  ctx.fill();

  const earthSphere = ctx.createLinearGradient(ex - 42, ey - 42, ex + 42, ey + 42);
  earthSphere.addColorStop(0, '#3B82F6');
  earthSphere.addColorStop(0.6, '#1D4ED8');
  earthSphere.addColorStop(1, '#0F172A');
  ctx.fillStyle = earthSphere;
  ctx.beginPath();
  ctx.arc(ex, ey, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(242, 239, 233, 0.72)';
  ctx.beginPath();
  ctx.ellipse(ex - 12, ey - 8, 18, 8, 0.3, 0, Math.PI * 2);
  ctx.ellipse(ex + 10, ey + 14, 15, 6, -0.2, 0, Math.PI * 2);
  ctx.fill();

  if (mode === 'dome') {
    // Cafe Plaster Wall Band & Terracotta Trim
    ctx.fillStyle = '#EAE4D8';
    ctx.fillRect(0, 320, W, 380);
    ctx.fillStyle = '#A64B38';
    ctx.fillRect(0, 320, 120, 380);
    ctx.fillRect(1928, 320, 120, 380);

    // Geodesic Window looking out at Moon craters
    ctx.fillStyle = '#12151E';
    ctx.fillRect(1220, 220, 560, 360);
    ctx.strokeStyle = '#141414';
    ctx.lineWidth = 10;
    ctx.strokeRect(1220, 220, 560, 360);

    // Horizon silhouettes inside window
    ctx.fillStyle = '#52525B';
    ctx.beginPath();
    ctx.moveTo(1220, 580);
    ctx.lineTo(1320, 495);
    ctx.lineTo(1460, 520);
    ctx.lineTo(1610, 480);
    ctx.lineTo(1780, 530);
    ctx.lineTo(1780, 580);
    ctx.closePath();
    ctx.fill();

    // 3-Row Vinyl & Frame Checkerboard Wall (Left-Center)
    const startX = 220;
    const startY = 345;
    const tileS = 68;
    const gap = 16;
    for (let r = 0; r < 3; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        const tx = startX + c * (tileS + gap);
        const ty = startY + r * (tileS + gap);
        ctx.fillStyle = '#141414';
        ctx.fillRect(tx - 4, ty - 4, tileS + 8, tileS + 8);
        ctx.fillStyle = '#F2EFE9';
        ctx.fillRect(tx, ty, tileS, tileS);
        if ((r + c) % 2 === 0) {
          ctx.fillStyle = '#141414';
          ctx.beginPath();
          ctx.arc(tx + tileS / 2, ty + tileS / 2, tileS * 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = c % 3 === 0 ? '#D93829' : '#E59A3C';
          ctx.beginPath();
          ctx.arc(tx + tileS / 2, ty + tileS / 2, tileS * 0.14, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = c % 2 === 0 ? '#6E4730' : '#1E5641';
          ctx.fillRect(tx + 8, ty + 8, tileS - 16, tileS - 16);
        }
      }
    }

    // Track Light Ceiling Strip + Warm Tungsten Cones
    ctx.fillStyle = '#111111';
    ctx.fillRect(0, 270, W, 56);
    [240, 560, 920, 1480, 1840].forEach((lx) => {
      const cone = ctx.createRadialGradient(lx, 325, 10, lx, 440, 220);
      cone.addColorStop(0, 'rgba(229, 154, 60, 0.36)');
      cone.addColorStop(1, 'transparent');
      ctx.fillStyle = cone;
      ctx.beginPath();
      ctx.arc(lx, 420, 220, 0, Math.PI * 2);
      ctx.fill();
    });

    // Emerald Acoustic Guitar on Stage Corner
    ctx.fillStyle = '#6E4730';
    ctx.fillRect(60, 620, 190, 90);
    ctx.fillStyle = '#1E5641';
    ctx.beginPath();
    ctx.ellipse(150, 565, 28, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(144, 480, 12, 60);

    // Saddle Leather Quilted Booths
    for (let b = 0; b < 4; b += 1) {
      const bx = 940 + b * 240;
      ctx.fillStyle = '#1A1918';
      ctx.fillRect(bx, 620, 185, 58);
      ctx.fillStyle = '#8B5233';
      ctx.fillRect(bx + 6, 650, 173, 45);
    }

    // Signpost Banner
    ctx.fillStyle = '#111111';
    ctx.fillRect(910, 355, 270, 88);
    ctx.strokeStyle = '#E59A3C';
    ctx.lineWidth = 4;
    ctx.strokeRect(910, 355, 270, 88);
    ctx.fillStyle = '#F2EFE9';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("THE 90'S CAFE", 1045, 396);
    ctx.fillStyle = '#D93829';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('LUNAR OUTPOST • SECTOR 09', 1045, 424);

    // Walnut & Terracotta Floor
    const floorGrad = ctx.createLinearGradient(0, 700, 0, H);
    floorGrad.addColorStop(0, '#5A3A28');
    floorGrad.addColorStop(1, '#1B1410');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 700, W, H - 700);
  } else {
    // Lunar Horizon Mode: Silver Regolith Craters & Exterior Glass Dome
    const horizonGrad = ctx.createLinearGradient(0, 480, 0, H);
    horizonGrad.addColorStop(0, '#78736A');
    horizonGrad.addColorStop(0.35, '#4A4640');
    horizonGrad.addColorStop(1, '#1A1816');
    ctx.fillStyle = horizonGrad;
    ctx.fillRect(0, 500, W, H - 500);

    // Crater ridges along the 360 rim
    ctx.fillStyle = '#3B3732';
    ctx.beginPath();
    ctx.moveTo(0, 540);
    for (let x = 0; x <= W; x += 64) {
      const y = 500 + Math.sin(x * 0.012) * 28 + Math.cos(x * 0.03) * 14;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, 600);
    ctx.lineTo(0, 600);
    ctx.closePath();
    ctx.fill();

    // Glowing Glass Dome Outpost
    ctx.fillStyle = 'rgba(229, 154, 60, 0.28)';
    ctx.strokeStyle = '#E59A3C';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(720, 595, 165, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Outpost Beacon Sign
    ctx.fillStyle = '#141414';
    ctx.fillRect(610, 535, 220, 46);
    ctx.fillStyle = '#D93829';
    ctx.fillRect(610, 535, 220, 6);
    ctx.fillStyle = '#F2EFE9';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('APOLLO 11 BLVD • BAY 09', 720, 566);

    // Rover Parking Silhouette
    ctx.fillStyle = '#CFC8BC';
    ctx.fillRect(1420, 625, 110, 42);
    ctx.fillStyle = '#D93829';
    ctx.fillRect(1440, 605, 58, 22);
    [1435, 1480, 1518].forEach((wx) => {
      ctx.fillStyle = '#141414';
      ctx.beginPath();
      ctx.arc(wx, 672, 16, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const LunarSphereScene = ({ view, scrollProgressRef, angleTextRef }) => {
  const { camera } = useThree();
  const controlsRef = useRef(null);
  const lastScrollAngleRef = useRef(0);
  const isUserDraggingRef = useRef(false);

  const texture = useMemo(() => buildProceduralPanorama(view.mode), [view.mode]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  useEffect(() => {
    lastScrollAngleRef.current = scrollProgressRef.current * Math.PI * 2;
    if (controlsRef.current) {
      controlsRef.current.setAzimuthalAngle(-0.45);
      controlsRef.current.update();
    } else {
      camera.rotation.y = -0.45;
    }
  }, [view.id, camera, scrollProgressRef]);

  useFrame((_, rawDelta) => {
    const deltaTime = Math.min(rawDelta, 0.05);
    const targetScrollAngle = scrollProgressRef.current * Math.PI * 2;
    const scrollDelta = targetScrollAngle - lastScrollAngleRef.current;
    const autoDrift = isUserDraggingRef.current ? 0 : deltaTime * 0.08;
    const totalStep = scrollDelta + autoDrift;

    if (Math.abs(totalStep) > 0.00001) {
      if (controlsRef.current) {
        const currentAzimuth = controlsRef.current.getAzimuthalAngle();
        controlsRef.current.setAzimuthalAngle(currentAzimuth - totalStep);
        controlsRef.current.update();
      } else {
        camera.rotation.y -= totalStep;
      }
      lastScrollAngleRef.current = targetScrollAngle;
    }

    if (angleTextRef.current) {
      const azimuth = controlsRef.current
        ? -controlsRef.current.getAzimuthalAngle()
        : -camera.rotation.y;
      const deg = ((Math.round(THREE.MathUtils.radToDeg(azimuth)) % 360) + 360) % 360;
      angleTextRef.current.textContent = `PAN: L → R • ${String(deg).padStart(3, '0')}° • ${CAFE_INFO.coordinates}`;
    }
  });

  return (
    <>
      <OrbitControls
        ref={controlsRef}
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        rotateSpeed={-0.45}
        onStart={() => {
          isUserDraggingRef.current = true;
        }}
        onEnd={() => {
          isUserDraggingRef.current = false;
        }}
      />
      <mesh scale={[-1, 1, 1]}>
        <sphereGeometry args={[500, 60, 40]} />
        <meshBasicMaterial map={texture} side={THREE.BackSide} />
      </mesh>

      {view.hotspots.map((hs) => (
        <Html key={hs.id} position={hs.position} center distanceFactor={280}>
          <div className={styles.hotspotTag}>
            <span className={styles.hotspotTitle}>● {hs.label}</span>
            <span className={styles.hotspotDetail}>{hs.detail}</span>
          </div>
        </Html>
      ))}
    </>
  );
};

export const Cafe360Tour = () => {
  const sectionRef = useRef(null);
  const vhsFlashRef = useRef(null);
  const angleTextRef = useRef(null);
  const scrollProgressRef = useRef(0);

  const [activeViewIndex, setActiveViewIndex] = useState(0);
  const activeView = LUNAR_VIEWS[activeViewIndex] ?? LUNAR_VIEWS[0];

  const handleSwitchView = (idx) => {
    if (idx === activeViewIndex) return;
    setActiveViewIndex(idx);

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!prefersReduced && vhsFlashRef.current) {
      gsap.fromTo(
        vhsFlashRef.current,
        { opacity: 0.85, y: -10 },
        { opacity: 0, y: 0, duration: 0.35, ease: 'power2.out' }
      );
    }
  };

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="lunar-dome-tour"
      className={styles.section}
      aria-label="3D Lunar Dome and Crater Sector Explorer"
    >
      <div className={styles.pinStage}>
        <div className="container">
          <div className={styles.headerRow}>
            <div>
              <div className={styles.kicker}>LUNAR OUTPOST • SEA OF TRANQUILITY EXPLORER</div>
              <h2 className={styles.title}>EXPLORE THE 90&apos;S LUNAR DOME.</h2>
            </div>

            <div className="stamp-pill stamp-pill--green">
              <Compass size={14} /> PAN: L → R • {CAFE_INFO.coordinates}
            </div>
          </div>

          <div className={styles.controlsBar}>
            <div className={styles.tabs} role="tablist" aria-label="Lunar dome explorer views">
              {LUNAR_VIEWS.map((view, idx) => (
                <button
                  key={view.id}
                  type="button"
                  role="tab"
                  aria-selected={activeViewIndex === idx}
                  onClick={() => handleSwitchView(idx)}
                  className={`${styles.tabBtn} ${
                    activeViewIndex === idx ? styles.tabBtnActive : ''
                  }`}
                >
                  <span className={styles.cassetteReel} aria-hidden="true" />
                  <span>{view.tabLabel}</span>
                </button>
              ))}
            </div>

            <div className={styles.rightActions}>
              <button
                type="button"
                className={styles.modePillBtn}
                onClick={() => handleSwitchView(activeViewIndex === 0 ? 1 : 0)}
              >
                <Eye size={14} />
                <span>{activeViewIndex === 0 ? 'VIEW HORIZON & ROVER BAY' : 'ZERO-GRAVITY DOME VIEW'}</span>
              </button>
              <button
                type="button"
                className={`${styles.modePillBtn} ${styles.directionsBtn}`}
                onClick={() => handleSwitchView(2)}
              >
                <Map size={14} />
                <span>CRATER RADAR MAP</span>
              </button>
            </div>
          </div>

          <div className={styles.viewportShell}>
            {activeView.mode !== 'radar' ? (
              <div className={styles.sceneLayer}>
                <TourWebGLErrorBoundary fallback={<LunarSectorMap />}>
                  <Canvas
                    camera={{ position: [0, 0, 0.1], fov: 72, near: 0.1, far: 1000 }}
                    dpr={[1, 1.75]}
                    gl={{ antialias: true, powerPreference: 'high-performance' }}
                  >
                    <LunarSphereScene
                      view={activeView}
                      scrollProgressRef={scrollProgressRef}
                      angleTextRef={angleTextRef}
                    />
                  </Canvas>
                </TourWebGLErrorBoundary>
              </div>
            ) : (
              <div className={styles.iframeWrap}>
                <LunarSectorMap />
              </div>
            )}

            <div ref={vhsFlashRef} className={styles.vhsFlash} aria-hidden="true" />

            {activeView.mode !== 'radar' && (
              <div className={styles.hudOverlay} aria-hidden="true">
                <div className={styles.cornerTL} />
                <div className={styles.cornerTR} />
                <div className={styles.cornerBL} />
                <div className={styles.cornerBR} />
                <div className={styles.reticle}>[ + ]</div>

                <div className={styles.hudTop}>
                  <div className={styles.hudPill}>
                    <span className={styles.recDot} />
                    <span>SECTOR-09 // LIVE 3D FEED</span>
                  </div>
                  <div className={styles.hudPill}>
                    <span ref={angleTextRef}>PAN: L → R • {CAFE_INFO.coordinates}</span>
                  </div>
                </div>

                <div className={styles.hudBottom}>
                  <div className={styles.hintBanner}>
                    SCROLL TO PAN LEFT → RIGHT OR DRAG DOME HORIZON 360°
                  </div>
                  <div className={styles.hudPill}>
                    {activeView.mode === 'dome'
                      ? 'THREE.JS DOME PANORAMA (L → R)'
                      : 'THREE.JS LUNAR HORIZON (L → R)'}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className={styles.roomMeta}>
            <span>
              <strong>{activeView.title}</strong> — {activeView.subtitle}
            </span>
            <span>{activeView.coords}</span>
          </div>

          <div className="ink-divider" style={{ marginTop: '1rem' }} aria-hidden="true" />
        </div>
      </div>
    </section>
  );
};
