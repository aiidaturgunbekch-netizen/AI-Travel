import React from 'react';
import type { DayItinerary, DayMove } from '../types';
import { PLACE_BY_ID } from '../data/places';
import { useI18n } from '../i18n';
import {
  directionsUrl,
  flightSearchUrl,
  hotelSearchUrl,
  transferBookingUrl,
  transferWhatsAppUrl,
  yurtCampsUrl,
} from '../utils/partnerLinks';

interface DayBookingProps {
  day: DayItinerary;
  prevDay?: DayItinerary;
  travelers: number;
  /** Month name for the WhatsApp message, e.g. "July". */
  monthLabel?: string;
}

/** For trips without planner data (AI answers): guess the move from the previous day's place. */
function guessMove(day: DayItinerary, prevDay?: DayItinerary): DayMove | undefined {
  if (!prevDay?.placeId || !day.placeId || prevDay.placeId === day.placeId) return undefined;
  return { fromId: prevDay.placeId, toId: day.placeId, km: 0, hours: 0 };
}

const LinkBtn: React.FC<{ href: string; icon: string; children: React.ReactNode; primary?: boolean; sponsored?: boolean }> = ({
  href,
  icon,
  children,
  primary,
  sponsored,
}) => (
  <a
    href={href}
    target="_blank"
    rel={`noopener noreferrer${sponsored ? ' sponsored' : ''}`}
    className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-lg text-[12px] font-bold transition-colors ${
      primary ? 'bg-[#00696d] text-white hover:bg-[#00585b]' : 'bg-white text-[#00696d] border border-[#00696d]/30 hover:bg-[#00696d]/10'
    }`}
  >
    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">{icon}</span>
    {children}
    <span className="material-symbols-outlined text-[13px] opacity-70" aria-hidden="true">open_in_new</span>
  </a>
);

/** "Where to stay" and "Transfer" with booking buttons for one day of the trip. */
export const DayBooking: React.FC<DayBookingProps> = ({ day, prevDay, travelers, monthLabel }) => {
  const { t, language } = useI18n();
  // Offline-planner days always carry stayYurt; AI days only have placeId.
  const fromPlanner = day.stayYurt !== undefined;
  const stayId = fromPlanner ? day.stayPlaceId : day.placeId;
  const stay = stayId ? PLACE_BY_ID[stayId] : undefined;
  const move = fromPlanner ? day.move : guessMove(day, prevDay);
  const from = move ? PLACE_BY_ID[move.fromId] : undefined;
  const to = move ? PLACE_BY_ID[move.toId] : undefined;

  const hasYurts = !!stay?.stays.yurt;
  const showStay = !!stay;
  const showMove = !!(move && from && to);
  if (!showStay && !showMove) return null;

  const routeText = from && to ? `${from.name[language]} → ${to.name[language]}` : '';
  const waText =
    from && to
      ? t('booking.waMessage', {
          from: from.name[language],
          to: to.name[language],
          people: travelers,
          month: monthLabel || '',
          day: day.dayNumber,
        })
      : '';
  const waUrl = showMove && !move!.flight ? transferWhatsAppUrl(waText) : null;
  const partnerTransferUrl = showMove && !move!.flight && from && to ? transferBookingUrl(from.name.en, to.name.en) : null;

  return (
    <div className="flex flex-col gap-2.5 no-print">
      {showStay && stay && (
        <div className="rounded-xl border border-[#e4e2df]/70 p-3 flex flex-col gap-2.5 bg-[#fbf9f6]">
          <div className="flex items-start gap-2">
            <span className="material-symbols-outlined text-[#00696d] text-[18px] mt-0.5" aria-hidden="true">hotel</span>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] uppercase font-bold text-[#5f6368]">{t('booking.stayTitle')}</span>
              <span className="text-[13px] font-semibold text-[#1b1c1a]">
                {day.stayYurt ? t('booking.stayYurtHint', { place: stay.name[language] }) : t('booking.stayHint', { place: stay.name[language] })}
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {!day.stayYurt && (
              <LinkBtn href={hotelSearchUrl(stay.id, stay.name.en, travelers, language)} icon="bed" primary sponsored>
                {t('booking.hotels')}
              </LinkBtn>
            )}
            {hasYurts && (
              <LinkBtn href={yurtCampsUrl(stay.name.en, stay.lat, stay.lng)} icon="camping" primary={day.stayYurt}>
                {t('booking.yurts')}
              </LinkBtn>
            )}
            {day.stayYurt && (
              <LinkBtn href={hotelSearchUrl(stay.id, stay.name.en, travelers, language)} icon="bed" sponsored>
                {t('booking.hotelsNearby')}
              </LinkBtn>
            )}
          </div>
        </div>
      )}

      {showMove && from && to && (
        <div className="rounded-xl border border-[#e4e2df]/70 p-3 flex flex-col gap-2.5 bg-[#fbf9f6]">
          <div className="flex items-start gap-2">
            <span className="material-symbols-outlined text-[#00696d] text-[18px] mt-0.5" aria-hidden="true">
              {move!.flight ? 'flight' : 'local_taxi'}
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-[10px] uppercase font-bold text-[#5f6368]">
                {move!.flight ? t('booking.flightTitle') : move!.roundTrip ? t('booking.transferRoundTitle') : t('booking.transferTitle')}
              </span>
              <span className="text-[13px] font-semibold text-[#1b1c1a]">{routeText}</span>
              {!move!.flight && move!.km > 0 && (
                <span className="text-[12px] text-[#44474c]">
                  {t('booking.transferFacts', { km: move!.km, h: String(move!.hours).replace('.', language === 'en' ? '.' : ',') })}
                  {move!.driverPrice && ` · ${t('booking.driverPrice', { price: move!.driverPrice })}`}
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {move!.flight ? (
              <LinkBtn href={flightSearchUrl(move!.fromId, move!.toId)} icon="flight_takeoff" primary sponsored>
                {t('booking.flights')}
              </LinkBtn>
            ) : (
              <>
                {waUrl && (
                  <LinkBtn href={waUrl} icon="chat" primary>
                    {t('booking.whatsapp')}
                  </LinkBtn>
                )}
                {partnerTransferUrl && (
                  <LinkBtn href={partnerTransferUrl} icon="local_taxi" primary={!waUrl} sponsored>
                    {t('booking.bookTransfer')}
                  </LinkBtn>
                )}
                <LinkBtn href={directionsUrl(from, to)} icon="directions_car">
                  {t('booking.route')}
                </LinkBtn>
              </>
            )}
          </div>
          {!move!.flight && !waUrl && !partnerTransferUrl && <p className="text-[11px] text-[#5f6368] leading-snug">{t('booking.transferTip')}</p>}
        </div>
      )}
    </div>
  );
};
