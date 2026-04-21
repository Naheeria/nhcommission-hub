export default function Tabs({ currentTab, onSwitch }) {
  const tabs = [
    { key: 'guide', label: '안내' },
    { key: 'samples', label: '샘플' },
    { key: 'slots', label: '슬롯' },
    { key: 'reviews', label: '리뷰' },
  ];
  return (
    <div className="card">
      <div className="tabs">
        {tabs.map((t) => (
          <button
            key={t.key}
            className={`tab${currentTab === t.key ? ' active' : ''}`}
            onClick={() => onSwitch(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
