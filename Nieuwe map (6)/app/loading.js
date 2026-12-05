export default function Loading() {
  return <main className="wrap" aria-busy="true"><div className="card" style={{ height: 220, background: 'linear-gradient(90deg,#EEF1F7,#F8F9FC,#EEF1F7)', backgroundSize: '200% 100%', animation: 'sh 1.2s linear infinite' }} /><style>{'@keyframes sh{to{background-position:-200% 0}}'}</style></main>;
}
