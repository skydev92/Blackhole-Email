import { getTimeZoneAbbreviation, parseTimeZone } from "../main.jsx";
function formatOfferZoneNote(e, t) {
  const n = getTimeZoneAbbreviation(t);
  if (!e) return `In no profile, so times are in ${n}, the calendar’s`;
  const o = parseTimeZone(e.weather?.timezone);
  if (!o) return `${e.name} · times in ${n}: the profile’s location has no time zone yet`;
  const i = o === t ? e.address.city : undefined;
  return `${e.name} · times in ${n}${i ? `, ${i}` : ""}`;
}
export { formatOfferZoneNote };
