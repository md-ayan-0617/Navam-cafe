import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LOOKBOOK_GALLERY } from '../../data/cafeData';
import { RetroImage } from '../artwork/RetroImage';
import styles from './LookbookSection.module.css';

gsap.registerPlugin(ScrollTrigger);

export const LookbookSection = ({
  limit,
  kicker = 'VISUAL LOOKBOOK • CRATER SECTOR 09',
  title = 'INSIDE & ON THE TABLE.',
}) => {
  const sectionRef = useRef(null);
  const items = limit ? LOOKBOOK_GALLERY.slice(0, limit) : LOOKBOOK_GALLERY;

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.js-look-card',
        { y: 18 },
        {
          y: 0,
          duration: 0.45,
          stagger: 0.04,
          ease: 'power3.out',
          immediateRender: false,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 92%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className={styles.section} aria-label="Cafe Lookbook Gallery">
      <div className="container">
        <div className={styles.header}>
          <div>
            <div className={styles.kicker}>{kicker}</div>
            <h2 className={styles.title}>{title}</h2>
          </div>
          <p className={styles.lead}>
            Warm AC leather booths, fairy-lit evening patio, live acoustic stage, and freshly
            poured affogatos &amp; oven-blistered garlic breads straight from our pure-veg kitchen.
          </p>
        </div>

        <div className={styles.grid}>
          {items.map((item) => (
            <article key={item.id} className={`js-look-card ${styles.card}`}>
              <div className={styles.photoBox}>
                <RetroImage
                  src={item.image}
                  fallbackSrc={item.fallbackImage}
                  alt={item.title}
                  aspectRatio="4 / 3"
                  className={styles.photoImg}
                />
              </div>
              <div className={styles.body}>
                <span className={styles.tag}>{item.tag}</span>
                <h3 className={styles.cardTitle}>{item.title}</h3>
                <p className={styles.caption}>{item.caption}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
