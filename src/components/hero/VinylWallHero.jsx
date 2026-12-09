import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Disc3, Guitar, ArrowDown } from 'lucide-react';
import { CAFE_INFO, VINYL_WALL_TILES } from '../../data/cafeData';
import { useCafeStore } from '../../store/useCafeStore';
import { VinylTileArt } from '../artwork/VinylTileArt';
import styles from './VinylWallHero.module.css';

gsap.registerPlugin(ScrollTrigger);

export const VinylWallHero = () => {
  const heroRef = useRef(null);
  const wallRef = useRef(null);
  const row1Ref = useRef(null);
  const row2Ref = useRef(null);
  const row3Ref = useRef(null);
  const headlineRef = useRef(null);
  const trackReadoutRef = useRef(null);
  const progressBarRef = useRef(null);

  const { activeVinylId, setActiveVinylId } = useCafeStore();
  const activeTile =
    VINYL_WALL_TILES.find((t) => t.id === activeVinylId) ?? VINYL_WALL_TILES[1];

  const row1 = VINYL_WALL_TILES.filter((t) => t.row === 1);
  const row2 = VINYL_WALL_TILES.filter((t) => t.row === 2);
  const row3 = VINYL_WALL_TILES.filter((t) => t.row === 3);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !heroRef.current) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.js-wall-tile',
        { scale: 0.95, y: 8 },
        {
          scale: 1,
          y: 0,
          duration: 0.45,
          stagger: { amount: 0.3, from: 'center' },
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );

      // Desktop & Tablet (min-width: 768px): GSAP Pinned Horizontal Scroll Wall
      mm.add('(min-width: 768px)', () => {
        const getDistance = (rowEl) => {
          if (!rowEl) return -520;
          const delta = rowEl.scrollWidth - window.innerWidth + 100;
          return -Math.max(260, delta);
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top 64px',
            end: '+=1150',
            pin: true,
            anticipatePin: 1,
            scrub: 0.85,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const step = Math.min(8, Math.max(1, Math.floor(self.progress * 8) + 1));
              if (trackReadoutRef.current) {
                trackReadoutRef.current.textContent = `TRACK ${String(step).padStart(2, '0')} / 08`;
              }
              if (progressBarRef.current) {
                gsap.set(progressBarRef.current, {
                  scaleX: Math.max(0.06, self.progress),
                });
              }
            },
          },
        });

        tl.to(
          row1Ref.current,
          { x: () => getDistance(row1Ref.current) * 1.0, ease: 'none' },
          0
        )
          .to(
            row2Ref.current,
            { x: () => getDistance(row2Ref.current) * 0.85, ease: 'none' },
            0
          )
          .to(
            row3Ref.current,
            { x: () => getDistance(row3Ref.current) * 1.15, ease: 'none' },
            0
          )
          .to('.js-vinyl-spin-scroll', { rotation: 720, ease: 'none' }, 0);

        if (headlineRef.current) {
          tl.fromTo(
            headlineRef.current,
            { fontVariationSettings: "'wdth' 85, 'wght' 900", x: 0 },
            { fontVariationSettings: "'wdth' 125, 'wght' 900", x: 24, ease: 'none' },
            0
          );
        }
      });

      mm.add('(max-width: 767px)', () => {
        gsap.to('.js-vinyl-spin-scroll', {
          rotation: 360,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.8,
          },
        });
      });
    }, heroRef);

    const wallEl = wallRef.current;
    const isDesktopPointer = window.matchMedia(
      '(hover: hover) and (pointer: fine) and (min-width: 1024px)'
    ).matches;

    if (!wallEl || !isDesktopPointer) {
      return () => {
        mm.revert();
        ctx.revert();
      };
    }

    const yTo = gsap.quickTo(wallEl, 'y', { duration: 0.5, ease: 'power3.out' });

    const handlePointerMove = (e) => {
      const rect = wallEl.getBoundingClientRect();
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      yTo(ny * -8);
    };

    const handlePointerLeave = () => {
      yTo(0);
    };

    const heroEl = heroRef.current;
    heroEl.addEventListener('pointermove', handlePointerMove);
    heroEl.addEventListener('pointerleave', handlePointerLeave);

    return () => {
      heroEl.removeEventListener('pointermove', handlePointerMove);
      heroEl.removeEventListener('pointerleave', handlePointerLeave);
      mm.revert();
      ctx.revert();
    };
  }, []);

  const renderRow = (tiles, ref) => (
    <div ref={ref} className={styles.tileRow}>
      {tiles.map((tile) => {
        const isSpinning = tile.kind === 'vinyl' && activeVinylId === tile.id;
        return (
          <button
            key={tile.id}
            type="button"
            onClick={() => setActiveVinylId(tile.id)}
            className={`js-wall-tile ${styles.tileFrame} ${
              tile.kind === 'frame' ? styles.frameTile : ''
            } ${activeVinylId === tile.id ? styles.tileActive : ''}`}
            aria-label={`${tile.title} — ${tile.subtitle}`}
          >
            <div
              className={tile.kind === 'vinyl' ? 'js-vinyl-spin-scroll' : ''}
              style={{ width: '100%', height: '100%' }}
            >
              <VinylTileArt tile={tile} isSpinning={isSpinning} />
            </div>

            {isSpinning && (
              <div className={styles.eqBars} aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
            )}

            <div className={styles.tileOverlay}>
              <strong>{tile.title}</strong>
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <section ref={heroRef} className={styles.hero} aria-label="Vinyl & Food Checkerboard Wall">
      <div className={`brick-edge ${styles.brickStrip}`} aria-hidden="true" />

      <div className={`container ${styles.topMeta}`}>
        <div className={styles.motifText}>
          <span>ता ना ना ताना ना ना ना...</span>
          <span className={styles.motifSub}>• {CAFE_INFO.subLabel}</span>
          <span ref={trackReadoutRef} className={styles.trackReadout}>
            TRACK 01 / 08
          </span>
        </div>
        <div className={styles.motifSub}>{CAFE_INFO.timings}</div>
      </div>

      {/* Centerpiece 12-Col x 3-Row Horizontal Checkerboard Wall */}
      <div className={styles.wallStage}>
        <div ref={wallRef} className={styles.rowsWrap}>
          {renderRow(row1, row1Ref)}
          {renderRow(row2, row2Ref)}
          {renderRow(row3, row3Ref)}
        </div>
      </div>

      {/* Oversized Overlapping Kinetic Typography */}
      <div className={`container ${styles.headlineArea}`}>
        <div className={styles.headlineRow}>
          <h1 ref={headlineRef} className={styles.heroTitle}>
            WE SERVE <span className={styles.brandWord}>90S</span> MEMORIES
            <br />
            IN ZERO GRAVITY.
          </h1>

          <div className={styles.heroRightCol}>
            <span className={styles.subBadge}>{CAFE_INFO.dietary.toUpperCase()} • MOON 000090</span>
            <p className={styles.heroCaption}>
              Scroll to glide through our 36-frame Vinyl &amp; Pure-Veg Gallery Wall at Crater
              Sector 09. Click any record to spin a lunar pressing with hot Zero-G Espresso
              Affogato.
            </p>
            <div className={styles.heroCtas}>
              <Link to="/menu" className={styles.primaryCta}>
                EXPLORE PURE VEG MENU →
              </Link>
              <Link to="/reserve" className={styles.secondaryCta}>
                BOOK DOME BOOTH
              </Link>
              <a href="#lunar-dome-tour" className={styles.secondaryCta}>
                3D LUNAR DOME ↓
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Walnut Acoustic Stage Strip + Horizontal Scrub Progress Bar */}
      <div className={`walnut-surface ${styles.walnutBar}`}>
        <div className={`container ${styles.walnutInner}`}>
          <div className={styles.nowSpinning}>
            <Disc3 size={15} color="#E59A3C" />
            <span>
              NOW SPINNING: <strong>{activeTile.title}</strong> ({activeTile.year})
            </span>
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
            <Guitar size={15} color="#A8E6CF" />
            <span>GREEN GUITAR STAGE • ZERO-G ACOUSTIC &amp; EARTHRISE NIGHTS</span>
          </div>

          <a href="#lunar-dome-tour" className={styles.scrollPrompt}>
            <span>EXPLORE SECTOR 09 DOME</span>
            <ArrowDown size={15} />
          </a>
        </div>

        <div className={styles.progressTrack} aria-hidden="true">
          <div ref={progressBarRef} className={styles.progressFill} />
        </div>
      </div>
    </section>
  );
};
