import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CAFE_INFO } from '../../data/cafeData';
import styles from './StageFooter.module.css';

gsap.registerPlugin(ScrollTrigger);

export const StageFooter = () => {
  const footerRef = useRef(null);
  const wordmarkRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !footerRef.current || !wordmarkRef.current) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        // Effect 10: Footer Giant Wordmark Stretch tied to scroll progress (Desktop)
        gsap.fromTo(
          wordmarkRef.current,
          {
            scaleX: 0.86,
            fontVariationSettings: "'wdth' 75, 'wght' 800",
            opacity: 0.65,
          },
          {
            scaleX: 1.03,
            fontVariationSettings: "'wdth' 125, 'wght' 900",
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 90%',
              end: 'bottom bottom',
              scrub: 0.6,
            },
          }
        );
      });
    }, footerRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <footer ref={footerRef} className={styles.footer}>
      <div className="container">
        <div className={styles.topGrid}>
          <div>
            <div className={styles.label}>SIDE B • LINER NOTES</div>
            <p className={styles.story}>
              Pressurized at Crater Sector 09 as a tribute to 1990s vinyl pressings, Doordarshan
              evenings, and Malgudi Days storytelling. 100% pure vegetarian lunar galley.
            </p>
            <div className={styles.badges}>
              <span className={styles.miniBadge}>100% PURE VEG</span>
              <span className={styles.miniBadge}>VEGAN FRIENDLY</span>
              <span className={styles.miniBadge}>ROVER PARKING</span>
              <span className={styles.miniBadge}>AIRLOCK ACCESSIBLE</span>
            </div>
          </div>

          <div>
            <div className={styles.label}>TRACKLIST ROUTES</div>
            <ul className={styles.linkList}>
              <li>
                <Link to="/" className={styles.linkItem}>
                  01 / HOME (VINYL WALL)
                </Link>
              </li>
              <li>
                <Link to="/menu" className={styles.linkItem}>
                  02 / PURE VEG MENU
                </Link>
              </li>
              <li>
                <Link to="/vibe" className={styles.linkItem}>
                  03 / VIBE &amp; PINBOARD
                </Link>
              </li>
              <li>
                <Link to="/reserve" className={styles.linkItem}>
                  04 / RESERVE A BOOTH
                </Link>
              </li>
              <li>
                <Link to="/contact" className={styles.linkItem}>
                  05 / SECTOR 09 RADAR MAP
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className={styles.label}>LUNAR OUTPOST</div>
            <p className={styles.infoText}>
              {CAFE_INFO.address}
              <br />
              <br />
              <strong style={{ color: '#E59A3C' }}>OPEN HOURS:</strong>
              <br />
              {CAFE_INFO.timings}
            </p>
          </div>

          <div>
            <div className={styles.label}>COMMS FREQUENCY</div>
            <p className={styles.infoText}>
              <span>{CAFE_INFO.phone}</span>
              <br />
              <span style={{ color: '#E59A3C' }}>{CAFE_INFO.commsChannel}</span>
              <br />
              <span>{CAFE_INFO.email}</span>
              <br />
              <Link to="/reserve" className={styles.linkItem}>
                INSTANT TABLE BOOKING ↗
              </Link>
              <br />
              <br />
              ZERO-G ACOUSTIC NIGHTS
              <br />
              EARTHRISE SCREENING DOME
            </p>
          </div>
        </div>

        {/* Effect 10: Giant Stretching Wordmark */}
        <div className={styles.wordmarkWrap}>
          <div ref={wordmarkRef} className={styles.giantWordmark}>
            THE 90&apos;S CAFE <span>•</span> MOON
          </div>
        </div>

        <div className={styles.bottomBar}>
          <span>ता ना ना ताना ना ना ना... • WE SERVE 90S MEMORIES IN ZERO GRAVITY</span>
          <span>{CAFE_INFO.coordinates}</span>
          <span>© {new Date().getFullYear()} {CAFE_INFO.shortName}</span>
        </div>
      </div>
    </footer>
  );
};
