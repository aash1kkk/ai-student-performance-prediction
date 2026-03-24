import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext.jsx';

export default function BackendBanner() {
  const { backendOnline } = useApp();
  const bannerRef = useRef(null);
  const timerRef  = useRef(null);

  useEffect(() => {
    if (backendOnline) {
      timerRef.current = setTimeout(() => {
        if (bannerRef.current) bannerRef.current.style.opacity = '0';
      }, 4000);
    }
    return () => clearTimeout(timerRef.current);
  }, [backendOnline]);

  const style = {
    position:'fixed', bottom:'16px', right:'16px', zIndex:999,
    display:'flex', alignItems:'center', gap:'8px',
    padding:'9px 16px', borderRadius:'10px', fontSize:'12.5px',
    fontWeight:600, boxShadow:'0 4px 16px rgba(0,0,0,0.4)',
    transition:'opacity 0.4s', cursor:'pointer',
    ...(backendOnline ? {
      background:'rgba(16,185,129,0.15)',
      border:'1px solid rgba(16,185,129,0.4)',
      color:'#6ee7b7',
    } : {
      background:'rgba(245,158,11,0.12)',
      border:'1px solid rgba(245,158,11,0.35)',
      color:'#fcd34d',
    }),
  };

  const dotColor = backendOnline ? '#10b981' : '#f59e0b';
  const msg      = backendOnline
    ? 'Backend & ML models connected'
    : 'Backend offline — Local AI mode';

  return (
    <div ref={bannerRef} style={style} onClick={() => {
      if (bannerRef.current) bannerRef.current.style.opacity = '0';
    }}>
      <span style={{width:'8px',height:'8px',background:dotColor,borderRadius:'50%',display:'inline-block'}}/>
      {msg}
    </div>
  );
}
