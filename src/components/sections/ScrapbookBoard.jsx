import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Shuffle, LayoutGrid, Layers, Expand, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { gsap } from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { SCRAPBOOK_ITEMS } from '../../data/cafeData';
import { RetroImage } from '../artwork/RetroImage';
import styles from './ScrapbookBoard.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(Draggable);
}

const DESKTOP_POSITIONS = [
  { x: 34, y: 34, rotate: -3.5 },
  { x: 405, y: 24, rotate: 2.5 },
  { x: 775, y: 40, rotate: -2.5 },
  { x: 56, y: 365, rotate: 3 },
  { x: 428, y: 350, rotate: -3 },
  { x: 790, y: 362, rotate: 2.8 },
];

export const ScrapbookBoard = () => {
  const boardRef = useRef(null);
  const draggableRefs = useRef([]);
  const [viewMode, setViewMode] = useState('pinboard');
  const [selectedIndex, setSelectedIndex] = useState(null);
  const zIndexTopRef = useRef(20);
  const pointerDownPosRef = useRef({ x: 0, y: 0 });

  useLayoutEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !boardRef.current || viewMode !== 'pinboard') return undefined;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const cards = gsap.utils.toArray('.js-scrap-item');
      const instances = Draggable.create(cards, {
        bounds: boardRef.current,
        edgeResistance: 0.65,
        inertia: true,
        cursor: 'grab',
        activeCursor: 'grabbing',
        onPress() {
          zIndexTopRef.current += 1;
          gsap.set(this.target, { zIndex: zIndexTopRef.current });
          gsap.to(this.target, { scale: 1.03, duration: 0.18, ease: 'power2.out' });
        },
        onRelease() {
          gsap.to(this.target, { scale: 1, duration: 0.25, ease: 'power2.out' });
        },
      });

      draggableRefs.current = instances;

      return () => {
        instances.forEach((d) => d.kill());
        draggableRefs.current = [];
      };
    });

    return () => {
      mm.revert();
    };
  }, [viewMode]);

  useEffect(() => {
    if (selectedIndex === null) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev === null ? 0 : (prev + 1) % SCRAPBOOK_ITEMS.length));
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) =>
          prev === null ? 0 : (prev - 1 + SCRAPBOOK_ITEMS.length) % SCRAPBOOK_ITEMS.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedIndex]);

  const handleReset = () => {
    const cards = gsap.utils.toArray('.js-scrap-item');
    cards.forEach((card, idx) => {
      const slot = DESKTOP_POSITIONS[idx] ?? { x: 40 + idx * 50, y: 40, rotate: 0 };
      gsap.to(card, {
        x: 0,
        y: 0,
        left: slot.x,
        top: slot.y,
        rotation: slot.rotate,
        scale: 1,
        zIndex: idx + 1,
        duration: 0.65,
        ease: 'power3.out',
      });
    });
  };

  const handleShuffle = () => {
    const board = boardRef.current;
    if (!board) return;
    const maxW = Math.max(260, board.clientWidth - 330);
    const maxH = Math.max(280, board.clientHeight - 340);
    const cards = gsap.utils.toArray('.js-scrap-item');
    cards.forEach((card, idx) => {
      const randLeft = 24 + Math.random() * maxW;
      const randTop = 24 + Math.random() * maxH;
      const randRot = (Math.random() - 0.5) * 14;
      gsap.to(card, {
        x: 0,
        y: 0,
        left: randLeft,
        top: randTop,
        rotation: randRot,
        zIndex: idx + 2,
        duration: 0.72,
        ease: 'back.out(1.2)',
      });
    });
  };

  const activePhoto = selectedIndex !== null ? SCRAPBOOK_ITEMS[selectedIndex] : null;

  return (
    <section
      className={styles.section}
      aria-label="The 90's Cafe Interactive Lunar Photo Pinboard"
    >
      <div className="container">
        <div className={styles.headerRow}>
          <div>
            <div className={styles.kicker}>05 / LUNAR OUTPOST MEMORY PINBOARD</div>
            <h2 className={styles.title}>POLAROIDS, POUR-OVERS &amp; ACOUSTIC NIGHTS.</h2>
            <p className={styles.subtitle}>
              Real snapshots from our walnut booths, Walkman mixtape corner, espresso bar, and
              fairy-lit evening courtyard. Drag cards on desktop or tap any print to inspect
              full-screen.
            </p>
          </div>

          <div className={styles.controlsBar}>
            <div className={styles.modeTabs} role="group" aria-label="Pinboard display mode">
              <button
                type="button"
                onClick={() => setViewMode('pinboard')}
                className={`${styles.modeBtn} ${viewMode === 'pinboard' ? styles.modeActive : ''}`}
              >
                <Layers size={14} /> PINBOARD
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`${styles.modeBtn} ${viewMode === 'grid' ? styles.modeActive : ''}`}
              >
                <LayoutGrid size={14} /> CLEAN GRID
              </button>
            </div>

            {viewMode === 'pinboard' && (
              <div className={styles.actionGroup}>
                <button type="button" onClick={handleShuffle} className={styles.actionBtn}>
                  <Shuffle size={14} /> SHUFFLE
                </button>
                <button type="button" onClick={handleReset} className={styles.actionBtn}>
                  <RotateCcw size={14} /> RESET
                </button>
              </div>
            )}
          </div>
        </div>

        <div
          ref={boardRef}
          className={`${styles.pinboard} ${
            viewMode === 'grid' ? styles.pinboardGridMode : styles.pinboardFreeMode
          }`}
        >
          {SCRAPBOOK_ITEMS.map((item, idx) => {
            const pos = DESKTOP_POSITIONS[idx] ?? {
              x: item.initialX,
              y: item.initialY,
              rotate: item.rotate,
            };

            return (
              <article
                key={item.id}
                className={`js-scrap-item ${styles.photoPrint}`}
                style={
                  viewMode === 'pinboard'
                    ? {
                        left: `${pos.x}px`,
                        top: `${pos.y}px`,
                        transform: `rotate(${pos.rotate}deg)`,
                      }
                    : undefined
                }
                onPointerDown={(e) => {
                  pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
                }}
                onClick={(e) => {
                  const dx = Math.abs(e.clientX - pointerDownPosRef.current.x);
                  const dy = Math.abs(e.clientY - pointerDownPosRef.current.y);
                  if (dx < 6 && dy < 6) {
                    setSelectedIndex(idx);
                  }
                }}
              >
                <span
                  className={styles.tapeStrip}
                  style={{ background: item.accent }}
                  aria-hidden="true"
                />

                <div className={styles.photoFrame}>
                  <RetroImage
                    src={item.image}
                    fallbackSrc="/images/cafe-retro-wall.jpg"
                    alt={item.title}
                    aspectRatio="4 / 3"
                    className={styles.photoImg}
                  />
                  <span className={styles.photoTag} style={{ background: item.accent }}>
                    {item.tag}
                  </span>
                  <button
                    type="button"
                    className={styles.zoomBadge}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedIndex(idx);
                    }}
                    aria-label={`Inspect ${item.title} photograph`}
                  >
                    <Expand size={13} />
                  </button>
                </div>

                <div className={styles.printBody}>
                  <div className={styles.printMeta}>
                    <span className={styles.printStamp}>{item.stamp}</span>
                  </div>
                  <h3 className={styles.printTitle}>{item.title}</h3>
                  <p className={styles.printCaption}>{item.caption}</p>
                  <div className={styles.printFooter}>
                    <span>{item.dateLabel}</span>
                    <span className={styles.viewPrompt}>VIEW PRINT ↗</span>
                  </div>
                </div>
              </article>
            );
          })}

          <div className={styles.boardFooterBadge}>
            <span>THE 90&apos;S CAFE ARCHIVE • CRATER SECTOR 09, MOON</span>
            <span>DRAG TO REARRANGE OR TAP TO ZOOM +</span>
          </div>
        </div>
      </div>

      {activePhoto && (
        <div
          className={styles.lightboxBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setSelectedIndex(null)}
        >
          <div className={styles.lightboxCard} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className={styles.lightboxClose}
              onClick={() => setSelectedIndex(null)}
              aria-label="Close photo viewer"
            >
              <X size={18} />
            </button>

            <div className={styles.lightboxMedia}>
              <RetroImage
                src={activePhoto.image}
                fallbackSrc="/images/cafe-retro-wall.jpg"
                alt={activePhoto.title}
                aspectRatio="4 / 3"
                loading="eager"
                className={styles.lightboxImg}
              />
            </div>

            <div className={styles.lightboxInfo}>
              <div className={styles.lightboxKicker}>
                <span style={{ color: activePhoto.accent }}>{activePhoto.tag}</span> •{' '}
                {activePhoto.stamp}
              </div>
              <h3 className={styles.lightboxTitle}>{activePhoto.title}</h3>
              <p className={styles.lightboxDesc}>{activePhoto.caption}</p>
              <div className={styles.lightboxNote}>
                <strong>CORNER NOTE:</strong> {activePhoto.tableNote}
              </div>

              <div className={styles.lightboxActions}>
                <div className={styles.lightboxNav}>
                  <button
                    type="button"
                    className={styles.navBtn}
                    onClick={() =>
                      setSelectedIndex(
                        (prev) => (prev - 1 + SCRAPBOOK_ITEMS.length) % SCRAPBOOK_ITEMS.length
                      )
                    }
                    aria-label="Previous photo"
                  >
                    <ChevronLeft size={16} /> PREV
                  </button>
                  <button
                    type="button"
                    className={styles.navBtn}
                    onClick={() =>
                      setSelectedIndex((prev) => (prev + 1) % SCRAPBOOK_ITEMS.length)
                    }
                    aria-label="Next photo"
                  >
                    NEXT <ChevronRight size={16} />
                  </button>
                </div>

                <Link
                  to="/reserve"
                  className={styles.reserveLink}
                  onClick={() => setSelectedIndex(null)}
                >
                  BOOK THIS TABLE ↗
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
