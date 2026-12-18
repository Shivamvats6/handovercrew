import React, { useState } from 'react';
import { useSite } from './ui.jsx';

export default function Compare() {
  const { settings } = useSite();
  const [pos, setPos] = useState(50);
  const img = `url(${settings.comparisonImage})`;
  return (
    <div className="compare" style={{ '--pos': pos + '%', '--comparison': img }}>
      <div className="before" role="img" aria-label="Illustrative before cleaning" />
      <div className="after" role="img" aria-label="Illustrative after cleaning" />
      <span className="photo-label before-label">BEFORE</span><span className="photo-label after-label">AFTER</span>
      <div className="divider"><div className="handle">↔</div></div>
      <input type="range" min="0" max="100" value={pos} onChange={(e) => setPos(+e.target.value)} aria-label="Adjust before and after cleaning comparison" />
    </div>
  );
}
