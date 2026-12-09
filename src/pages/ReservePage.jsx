import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import styles from './ReservePage.module.css';

const bookingSchema = z.object({
  guestName: z.string().min(2, 'Please enter your name or callsign (min 2 characters).'),
  phone: z
    .string()
    .regex(/^[0-9+\-\s()]{7,20}$/, 'Enter a valid lunar comms number or contact line.'),
  date: z.string().min(1, 'Pick an Earth/Lunar cycle date.'),
  timeSlot: z.string().min(1, 'Choose a time slot.'),
  guests: z.coerce.number().min(1, 'Minimum 1 explorer.').max(35, 'Max 35 per dome ticket.'),
  seating: z.string().min(1, 'Select a seating zone.'),
  occasion: z.string().min(1, 'Select an occasion.'),
  notes: z.string().optional(),
});

export const ReservePage = () => {
  const [ticketCode, setTicketCode] = useState(null);
  const [summary, setSummary] = useState(null);

  const todayStr = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      date: todayStr,
      timeSlot: '19:30 UTC',
      guests: 4,
      seating: 'Pressurized AC Booth',
      occasion: 'Casual Espresso & Vinyl',
    },
  });

  const onSubmit = (data) => {
    const code = `MOON-90-${Math.floor(1000 + Math.random() * 9000)}`;
    setSummary(data);
    setTicketCode(code);
  };

  return (
    <section className={styles.page}>
      <div className="container">
        <div className={styles.grid}>
          <div>
            <div className={styles.kicker}>INSTANT DOME BOOKING • CRATER SECTOR 09</div>
            <h1 className={styles.title}>
              BOOK A BOOTH AT{' '}
              <span style={{ fontFamily: 'var(--font-brand)', color: 'var(--accent-red)' }}>
                THE 90&apos;S CAFE
              </span>
              .
            </h1>
            <p className={styles.desc}>
              Planning a Zero-G Espresso Affogato catch-up, an acoustic birthday jam, or an
              Earthrise screening night with your crew? Lock in your preferred dome booth below and
              receive an instant on-screen airlock pass.
            </p>

            <div className={styles.infoCard}>
              <div>
                <strong>LUNAR ADDRESS:</strong> {CAFE_INFO.address}
              </div>
              <div>
                <strong>HOURS:</strong> {CAFE_INFO.timings}
              </div>
              <div>
                <strong>COMMS LINE:</strong> {CAFE_INFO.phone} • {CAFE_INFO.commsChannel}
              </div>
              <div>
                <strong>GALLEY:</strong> {CAFE_INFO.dietary}
              </div>
              <div style={{ borderTop: '1.5px solid var(--border-ink)', paddingTop: '0.65rem' }}>
                <strong style={{ color: 'var(--accent-red)' }}>
                  AIRLOCK ETIQUETTE &amp; CREW BOOKING NOTES:
                </strong>
                <br />• Booths are held for 20 minutes past your UTC docking window.
                <br />• Groups of 8+ can reserve our Private Glass Dome lounge.
                <br />• 100% eggless celebration cakes welcome with prior mission note.
                <br />• Free rover parking at Bay 09 along Apollo 11 Boulevard.
              </div>
            </div>
          </div>

          <div className={styles.formCard}>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className={styles.formGrid}>
                <div>
                  <label className={styles.label} htmlFor="guestName">
                    EXPLORER NAME / CALLSIGN *
                  </label>
                  <input
                    id="guestName"
                    className={styles.input}
                    placeholder="e.g. Commander Arjun"
                    {...register('guestName')}
                  />
                  {errors.guestName && <div className={styles.error}>{errors.guestName.message}</div>}
                </div>

                <div>
                  <label className={styles.label} htmlFor="phone">
                    COMMS NUMBER / RADIO LINE *
                  </label>
                  <input
                    id="phone"
                    className={styles.input}
                    placeholder="+00 (909) 555-0199"
                    {...register('phone')}
                  />
                  {errors.phone && <div className={styles.error}>{errors.phone.message}</div>}
                </div>

                <div>
                  <label className={styles.label} htmlFor="date">
                    DATE *
                  </label>
                  <input
                    id="date"
                    type="date"
                    min={todayStr}
                    className={styles.input}
                    {...register('date')}
                  />
                  {errors.date && <div className={styles.error}>{errors.date.message}</div>}
                </div>

                <div>
                  <label className={styles.label} htmlFor="timeSlot">
                    TIME SLOT (UTC) *
                  </label>
                  <select id="timeSlot" className={styles.select} {...register('timeSlot')}>
                    <option value="11:30 UTC">11:30 UTC (Morning Affogato)</option>
                    <option value="13:30 UTC">13:30 UTC (Crater Lunch &amp; Garlic Bread)</option>
                    <option value="16:30 UTC">16:30 UTC (Earthrise Chai Happy Hours)</option>
                    <option value="19:30 UTC">19:30 UTC (Live Acoustic / Dinner)</option>
                    <option value="21:00 UTC">21:00 UTC (Late Cycle Track-Light)</option>
                  </select>
                </div>

                <div>
                  <label className={styles.label} htmlFor="guests">
                    EXPLORER COUNT *
                  </label>
                  <input
                    id="guests"
                    type="number"
                    min={1}
                    max={35}
                    className={styles.input}
                    {...register('guests')}
                  />
                  {errors.guests && <div className={styles.error}>{errors.guests.message}</div>}
                </div>

                <div>
                  <label className={styles.label} htmlFor="seating">
                    DOME SEATING ZONE *
                  </label>
                  <select id="seating" className={styles.select} {...register('seating')}>
                    <option value="Pressurized AC Booth">Pressurized AC Booth</option>
                    <option value="Vinyl Wall Table">Vinyl Wall Table</option>
                    <option value="Earthrise Glass Patio">Earthrise Glass Patio</option>
                    <option value="Private Glass Dome Lounge">Private Glass Dome Lounge</option>
                  </select>
                </div>

                <div className={styles.fieldFull}>
                  <label className={styles.label} htmlFor="occasion">
                    OCCASION *
                  </label>
                  <select id="occasion" className={styles.select} {...register('occasion')}>
                    <option value="Casual Espresso & Vinyl">Casual Espresso &amp; Vinyl</option>
                    <option value="Orbit Birthday Party & Decor">
                      Orbit Birthday Party &amp; Decor
                    </option>
                    <option value="Crew Reunion / Outpost Meetup">
                      Crew Reunion / Outpost Meetup
                    </option>
                    <option value="Zero-G Acoustic / Match Screening">
                      Zero-G Acoustic / Match Screening
                    </option>
                    <option value="Vegan / Zero-Onion Family Dining">
                      Vegan / Zero-Onion Family Dining
                    </option>
                  </select>
                </div>

                <div className={styles.fieldFull}>
                  <label className={styles.label} htmlFor="notes">
                    SPECIAL REQUESTS (VINYL TRACK / VEGAN / CAKE)
                  </label>
                  <textarea
                    id="notes"
                    rows={3}
                    className={styles.textarea}
                    placeholder="e.g. Queue Lunar Side A / Oat-milk Affogato / Eggless birthday cake..."
                    {...register('notes')}
                  />
                </div>
              </div>

              <button type="submit" className={styles.submitBtn}>
                CONFIRM INSTANT AIRLOCK RESERVATION ✓
              </button>
            </form>

            {ticketCode && summary && (
              <div className={styles.ticketPass} role="status">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700 }}>
                  <CheckCircle2 size={18} color="#1E5641" />
                  <span>CONFIRMED PASS • {ticketCode}</span>
                </div>
                <p style={{ fontSize: '0.86rem', marginTop: '0.5rem', lineHeight: 1.55 }}>
                  Booth held for <strong>{summary.guestName}</strong> ({summary.guests} explorers) on{' '}
                  <strong>{summary.date}</strong> at <strong>{summary.timeSlot}</strong> in{' '}
                  <strong>{summary.seating}</strong> ({summary.occasion}).
                  {summary.notes ? ` Note: "${summary.notes}"` : ''}
                </p>
                <div
                  style={{
                    marginTop: '0.75rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.6rem',
                    alignItems: 'center',
                  }}
                >
                  <span className="stamp-pill stamp-pill--green">
                    ROVER BAY 09 CLEARANCE GRANTED
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setTicketCode(null);
                      setSummary(null);
                      reset();
                    }}
                    className={styles.waBtn}
                    style={{ cursor: 'pointer' }}
                  >
                    <RotateCcw size={14} /> BOOK ANOTHER BOOTH
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
