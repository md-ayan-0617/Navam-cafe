import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { Check, ClipboardCheck, Plus, Search } from 'lucide-react';
import { CAFE_INFO, MENU_CATEGORIES, MENU_ITEMS } from '../data/cafeData';
import { useCafeStore } from '../store/useCafeStore';
import { DishVisual } from '../components/artwork/DishVisual';
import styles from './MenuPage.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(Flip);
}

export const MenuPage = () => {
  const {
    activeCategory,
    setActiveCategory,
    inquiryItems,
    toggleInquiryItem,
    clearInquiry,
  } = useCafeStore();

  const gridRef = useRef(null);
  const previewRef = useRef(null);
  const flipStateRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredDish, setHoveredDish] = useState(null);
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  const visibleItems = useMemo(() => {
    return MENU_ITEMS.filter((item) => {
      const catMatch = activeCategory === 'ALL' || item.category === activeCategory;
      const q = searchQuery.trim().toLowerCase();
      const searchMatch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return catMatch && searchMatch;
    });
  }, [activeCategory, searchQuery]);

  const selectedDishes = MENU_ITEMS.filter((item) => inquiryItems.includes(item.id));
  const selectedTotal = selectedDishes.reduce((acc, item) => acc + item.price, 0);

  const handleSelectCategory = (cat) => {
    if (cat === activeCategory) return;
    if (gridRef.current) {
      flipStateRef.current = Flip.getState(gridRef.current.querySelectorAll('.js-flip-card'));
    }
    setActiveCategory(cat);
  };

  useLayoutEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!flipStateRef.current || prefersReduced || !gridRef.current) {
      flipStateRef.current = null;
      return;
    }

    const state = flipStateRef.current;
    flipStateRef.current = null;

    const ctx = gsap.context(() => {
      Flip.from(state, {
        targets: '.js-flip-card',
        duration: 0.45,
        ease: 'power3.out',
        stagger: 0.02,
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            { opacity: 0, y: 14, scale: 0.97 },
            { opacity: 1, y: 0, scale: 1, duration: 0.35, stagger: 0.02 }
          ),
        onLeave: (elements) => gsap.to(elements, { opacity: 0, scale: 0.95, duration: 0.2 }),
      });
    }, gridRef);

    return () => ctx.revert();
  }, [activeCategory]);

  const handleMouseMove = (e) => {
    if (!previewRef.current) return;
    gsap.to(previewRef.current, {
      x: e.clientX + 24,
      y: e.clientY - 95,
      duration: 0.26,
      ease: 'power3.out',
    });
  };

  return (
    <section className={styles.page} onMouseMove={handleMouseMove}>
      <div className="container">
        <div className={styles.header}>
          <div>
            <div className={styles.kicker}>
              100% PURE VEGETARIAN &amp; VEGAN GALLEY • {CAFE_INFO.subLabel}
            </div>
            <h1 className={styles.title}>
              <span style={{ fontFamily: 'var(--font-brand)', color: 'var(--accent-red)' }}>
                THE 90&apos;S
              </span>{' '}
              TRACKLIST MENU.
            </h1>
            <p className={styles.subtitle}>
              18 freshly prepared pure-veg dishes, Zero-G espresso affogatos, blistered sourdough
              garlic breads, and lunar desserts. Tap &ldquo;Add to Table Order&rdquo; to queue items
              directly to your Dome Booth.
            </p>
          </div>

          <div className={styles.stampBox}>
            <span className="stamp-pill stamp-pill--red">100% PURE VEG.</span>
            <span className="stamp-pill stamp-pill--green">VEGAN &amp; ZERO-G FRIENDLY.</span>
            <span className="stamp-pill">24/7 • 11–11 UTC</span>
          </div>
        </div>

        <div className={styles.notesStrip}>
          <div className={styles.noteItem}>
            <div className={styles.noteTitle}>PLANT-MILK BARISTA SWAP</div>
            Oat, Almond, or Soy milk available for any Espresso Affogato, Cold Brew, or Latte.
          </div>
          <div className={styles.noteItem}>
            <div className={styles.noteTitle}>ZERO-ONION &amp; GARLIC PREP</div>
            Pizzas, Pastas &amp; Nachos customizable on our dedicated clean prep station.
          </div>
          <div className={styles.noteItem}>
            <div className={styles.noteTitle}>SPICE &amp; HEAT CUSTOMIZATION</div>
            Choose Mild Nostalgia, Classic Peri-Peri, or Crater Flare Chilli on savory plates.
          </div>
        </div>

        <div className={styles.controlsWrap}>
          <div className={styles.searchRow}>
            <Search size={16} />
            <input
              type="search"
              className={styles.searchInput}
              placeholder="Search Affogato, Garlic Bread, Vegan, Pasta..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search menu dishes"
            />
          </div>

          <div className={styles.tabs} role="tablist" aria-label="Menu categories">
            {MENU_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                onClick={() => handleSelectCategory(cat)}
                className={`${styles.tabBtn} ${
                  activeCategory === cat ? styles.tabBtnActive : ''
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div ref={gridRef} className={styles.dishGrid}>
          {visibleItems.map((item) => {
            const added = inquiryItems.includes(item.id);
            return (
              <article
                key={item.id}
                data-flip-id={item.id}
                className={`js-flip-card ${styles.dishCard}`}
                onMouseEnter={() => setHoveredDish(item)}
                onMouseLeave={() => setHoveredDish(null)}
              >
                <div>
                  <div className={styles.photoWrap}>
                    <DishVisual item={item} />
                  </div>

                  <div className={styles.cardBody}>
                    <div className={styles.titleRow}>
                      <h2 className={styles.dishName}>{item.name}</h2>
                      <span className={styles.priceVal}>₹{item.price}</span>
                    </div>

                    <div className={styles.tagLine}>
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className={`${styles.miniTag} ${
                            tag.includes('VEGAN')
                              ? styles.veganTag
                              : tag.includes('BEST') || tag.includes('CHEF')
                                ? styles.bestsellerTag
                                : ''
                          }`}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <p className={styles.descText}>{item.description}</p>
                    <div className={styles.profileLine}>{item.profileTag}</div>
                  </div>
                </div>

                <div className={styles.cardFooter}>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderSubmitted(false);
                      toggleInquiryItem(item.id);
                    }}
                    className={`${styles.addBtn} ${added ? styles.addBtnActive : ''}`}
                  >
                    {added ? <Check size={15} /> : <Plus size={15} />}
                    <span>{added ? 'QUEUED FOR BOOTH' : 'ADD TO TABLE ORDER'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {selectedDishes.length > 0 && (
        <div className={styles.inquiryDock} role="region" aria-label="Dome Table Order Builder">
          <div className={styles.inquiryMeta}>
            <strong>{selectedDishes.length} DISHES QUEUED</strong> • EST. TOTAL:{' '}
            <span style={{ color: '#E59A3C', fontWeight: 700 }}>₹{selectedTotal}</span>
            {orderSubmitted && (
              <span style={{ marginLeft: '0.65rem', color: '#2FB37C', fontWeight: 700 }}>
                ✓ SENT TO SECTOR 09 GALLEY
              </span>
            )}
          </div>
          <div className={styles.inquiryActions}>
            <button
              type="button"
              onClick={() => {
                clearInquiry();
                setOrderSubmitted(false);
              }}
              className={styles.clearBtn}
            >
              CLEAR
            </button>
            <button
              type="button"
              onClick={() => setOrderSubmitted(true)}
              className={styles.waSendBtn}
            >
              <ClipboardCheck size={15} />{' '}
              {orderSubmitted ? 'ORDER TICKET CONFIRMED ✓' : 'CONFIRM DOME TABLE ORDER ✓'}
            </button>
          </div>
        </div>
      )}

      <div
        ref={previewRef}
        className={`desktop-only-cursor ${styles.floatingPreview} ${
          hoveredDish ? styles.floatingPreviewVisible : ''
        }`}
        aria-hidden="true"
      >
        {hoveredDish && <DishVisual item={hoveredDish} />}
      </div>
    </section>
  );
};
