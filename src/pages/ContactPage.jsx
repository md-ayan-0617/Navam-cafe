import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Clock, Radio, Mail, Compass, Check } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import { LunarSectorMap } from '../components/artwork/LunarSectorMap';
import styles from './ContactPage.module.css';

export const ContactPage = () => {
  const [copiedComms, setCopiedComms] = useState(false);

  const handleCopyComms = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(`${CAFE_INFO.phone} | ${CAFE_INFO.email}`).catch(() => {});
    }
    setCopiedComms(true);
    window.setTimeout(() => setCopiedComms(false), 2000);
  };

  return (
    <section className={styles.page}>
      <div className="container">
        <div className={styles.kicker}>LUNAR COORDINATES • SEA OF TRANQUILITY</div>
        <h1 className={styles.title}>FIND US AT CRATER SECTOR 09.</h1>

        <div className={styles.grid}>
          <div className={styles.detailsCard}>
            <div>
              <div className={styles.block}>
                <div className={styles.blockLabel}>
                  <MapPin size={14} /> FICTIONAL LUNAR ADDRESS
                </div>
                <div className={styles.blockValue}>{CAFE_INFO.address}</div>
                <p className={styles.noteText}>
                  <strong>Navigation Bearings:</strong> Follow Apollo 11 Boulevard northeast from
                  Tranquility Base toward Sector 09. Look for our matte-black geodesic airlock and
                  warm tungsten track lights glowing through the dome.
                </p>
              </div>

              <div className={styles.block} style={{ marginTop: '1rem' }}>
                <div className={styles.blockLabel}>
                  <Clock size={14} /> OPERATING HOURS
                </div>
                <div className={styles.blockValue}>{CAFE_INFO.timings}</div>
                <p className={styles.noteText}>
                  Daily Earthrise Chai &amp; Garlic Bread Happy Hours: 16:00 – 19:00 UTC. Friday
                  Zero-G Acoustic Jam: 20:00 UTC onwards.
                </p>
              </div>

              <div className={styles.block} style={{ marginTop: '1rem' }}>
                <div className={styles.blockLabel}>
                  <Phone size={14} /> COMMS FREQUENCY &amp; SUB-SPACE MAIL
                </div>
                <div className={styles.blockValue}>
                  {CAFE_INFO.phone} • {CAFE_INFO.commsChannel}
                </div>
                <p className={styles.noteText}>
                  <Mail size={13} style={{ display: 'inline', verticalAlign: 'middle' }} />{' '}
                  {CAFE_INFO.email} • {CAFE_INFO.socialHandle}
                </p>
              </div>

              <div style={{ marginTop: '1rem', fontFamily: 'var(--font-mono)', fontSize: '0.76rem' }}>
                <div className={styles.blockLabel}>
                  <Compass size={14} /> ROVER DOCK &amp; ACCESSIBILITY
                </div>
                <div>
                  Free pressurized Rover Parking at Bay 09 • Airlock accessible ramp entry •
                  Sub-space relay Wi-Fi • Lunar Credits, Cards &amp; NFC accepted.
                </div>
              </div>
            </div>

            <div className={styles.actions}>
              <button type="button" onClick={handleCopyComms} className={styles.callBtn}>
                {copiedComms ? <Check size={15} /> : <Radio size={15} />}
                {copiedComms ? 'COMMS COPIED ✓' : 'COPY COMMS & EMAIL'}
              </button>
              <Link to="/reserve" className={styles.waBtn}>
                RESERVE A DOME BOOTH ↗
              </Link>
            </div>
          </div>

          <div className={styles.mapCard}>
            <LunarSectorMap compact={false} />
          </div>
        </div>
      </div>
    </section>
  );
};
