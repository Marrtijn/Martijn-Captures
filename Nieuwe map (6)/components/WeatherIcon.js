export default function WeatherIcon({ size = 56, rain = true }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#7FA8FF" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 16h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.5 3.5 0 0 0 7 16z" />
      {rain && <><path d="M9 19l-1 2" /><path d="M13 19l-1 2" /><path d="M17 19l-1 2" /></>}
    </svg>
  );
}
