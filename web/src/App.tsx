import React, { useMemo, useState } from 'react';
import pilotData from '../../data/pilot/family.json';
import { FamilyData, Member } from './types';
import { computeKinship } from './kinship';

const data = pilotData as FamilyData;
const CLAN_PIN = import.meta.env.VITE_CLAN_PIN || '1910';

export function App() {
  const [unlocked, setUnlocked] = useState<boolean>(
    () => sessionStorage.getItem('gia_pha_unlocked') === '1'
  );
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [tab, setTab] = useState<'tree' | 'ngaygio' | 'map' | 'xungho'>('tree');
  const [privacyMode, setPrivacyMode] = useState<'family' | 'public'>(
    import.meta.env.MODE === 'public' ? 'public' : 'family'
  );
  const [selectedId, setSelectedId] = useState<string>(data.members[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [kinA, setKinA] = useState<string>(data.members[0]?.id ?? '');
  const [kinB, setKinB] = useState<string>(data.members[data.members.length - 1]?.id ?? '');
  const [zoom, setZoom] = useState(1);

  const byId = useMemo(() => new Map(data.members.map((m) => [m.id, m])), []);

  const generations = useMemo(() => {
    const map = new Map<number, Member[]>();
    for (const m of data.members) {
      if (search && !m.name.toLowerCase().includes(search.toLowerCase())) continue;
      const list = map.get(m.generation) ?? [];
      list.push(m);
      map.set(m.generation, list);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [search]);

  const selected = byId.get(selectedId);
  const ngayGioList = useMemo(
    () => data.members.filter((m) => !m.isLiving && m.deathDate?.lunar),
    []
  );

  const displayName = (m: Member) =>
    privacyMode === 'public' && m.isLiving ? 'Thành viên (Ẩn danh)' : m.name;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === CLAN_PIN) {
      sessionStorage.setItem('gia_pha_unlocked', '1');
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  if (!unlocked) {
    return (
      <div className="pin-gate">
        <form className="pin-card" onSubmit={handleUnlock}>
          <h1>{data.meta.clanName}</h1>
          <p className="subtitle">{data.meta.branchName} • {data.meta.origin}</p>
          <p className="pin-hint">Nhập mã PIN dòng họ để xem gia phả (mặc định thí điểm: 1910)</p>
          <input
            type="password"
            inputMode="numeric"
            placeholder="Nhập mã PIN..."
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            autoFocus
          />
          {pinError && <p className="pin-error">Mã PIN chưa đúng, vui lòng thử lại.</p>}
          <button type="submit" className="btn active pin-submit">Mở Gia Phả</button>
        </form>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>{data.meta.clanName} — {data.meta.branchName}</h1>
          <p className="subtitle">Quê quán: {data.meta.origin} • Cập nhật: {data.meta.updatedAt}</p>
        </div>
        <div className="controls">
          <button
            className={privacyMode === 'family' ? 'btn active' : 'btn'}
            onClick={() => setPrivacyMode(privacyMode === 'family' ? 'public' : 'family')}
          >
            Chế độ: {privacyMode === 'family' ? 'Gia đình (Đầy đủ)' : 'Công khai (Ẩn người sống)'}
          </button>
        </div>
      </header>

      <nav className="tabs">
        <button className={tab === 'tree' ? 'tab active' : 'tab'} onClick={() => setTab('tree')}>Cây Gia Phả</button>
        <button className={tab === 'ngaygio' ? 'tab active' : 'tab'} onClick={() => setTab('ngaygio')}>Ngày Giỗ ({ngayGioList.length})</button>
        <button className={tab === 'map' ? 'tab active' : 'tab'} onClick={() => setTab('map')}>Bản đồ Di sản</button>
        <button className={tab === 'xungho' ? 'tab active' : 'tab'} onClick={() => setTab('xungho')}>Tính Xưng Hô</button>
      </nav>

      {tab === 'tree' && (
        <div className="workspace">
          <div className="tree-panel">
            <div className="toolbar">
              <input
                type="text"
                placeholder="Tìm theo tên..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="zoom-controls">
                <button className="btn" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(1)))}>-</button>
                <span>{Math.round(zoom * 100)}%</span>
                <button className="btn" onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(1)))}>+</button>
              </div>
            </div>

            <div className="tree-canvas" style={{ transform: `scale(${zoom})`, transformOrigin: 'top left' }}>
              {generations.map(([gen, members]) => (
                <div key={gen} className="gen-row">
                  <div className="gen-label">Đời {gen}</div>
                  <div className="gen-cards">
                    {members.map((m) => (
                      <div
                        key={m.id}
                        className={`card ${selectedId === m.id ? 'selected' : ''} ${m.gender}`}
                        onClick={() => setSelectedId(m.id)}
                      >
                        <div className="card-top">
                          <strong>{displayName(m)}</strong>
                          <span className={`badge ${m.approvalStatus}`}>
                            {m.approvalStatus === 'approved' ? 'Đã duyệt' : 'Nháp'}
                          </span>
                        </div>
                        <div className="card-meta">
                          {m.isLiving ? 'Còn sống' : `Mất: ${m.deathDate?.lunar ?? m.deathDate?.solar ?? 'Chưa rõ'}`}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selected && (
            <aside className="detail-panel">
              <h2>{displayName(selected)}</h2>
              <p><strong>Đời thứ:</strong> {selected.generation} • <strong>Chi:</strong> {selected.branch}</p>
              {selected.otherNames?.huy && <p><strong>Tên húy:</strong> {selected.otherNames.huy}</p>}
              {selected.otherNames?.thuyHieu && <p><strong>Thụy hiệu:</strong> {selected.otherNames.thuyHieu}</p>}
              {!(privacyMode === 'public' && selected.isLiving) && (
                <>
                  {selected.birthDate && <p><strong>Sinh:</strong> {selected.birthDate.solar || ''} {selected.birthDate.lunar ? `(ÂL: ${selected.birthDate.lunar})` : ''}</p>}
                  {selected.deathDate && <p><strong>Mất (Giỗ):</strong> {selected.deathDate.lunar || selected.deathDate.solar}</p>}
                  {selected.birthPlace && <p><strong>Nơi sinh:</strong> {selected.birthPlace}</p>}
                  {selected.burialPlace && <p><strong>Mộ phần:</strong> {selected.burialPlace.name}</p>}
                  {selected.biography && <p><strong>Tiểu sử:</strong> {selected.biography}</p>}
                </>
              )}
              <div className="sources">
                <strong>Nguồn trích dẫn:</strong>
                {selected.sources && selected.sources.length > 0 ? (
                  <ul>
                    {selected.sources.map((s, i) => (
                      <li key={i}>{s.title} ({s.page})</li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">Chưa có trích dẫn tài liệu gốc.</p>
                )}
              </div>
            </aside>
          )}
        </div>
      )}

      {tab === 'ngaygio' && (
        <div className="panel">
          <h2>Lịch Ngày Giỗ (Âm Lịch)</h2>
          <table className="table">
            <thead>
              <tr><th>Họ tên</th><th>Đời</th><th>Ngày Giỗ (ÂL)</th><th>Mộ phần</th></tr>
            </thead>
            <tbody>
              {ngayGioList.map((m) => (
                <tr key={m.id}>
                  <td>{m.name}</td>
                  <td>Đời {m.generation}</td>
                  <td><strong>{m.deathDate?.lunar}</strong></td>
                  <td>{m.burialPlace?.name ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'map' && (
        <div className="panel">
          <h2>Bản đồ Nhà thờ họ & Mộ phần</h2>
          {data.meta.ancestralHall && (
            <div className="geo-card">
              <h3>{data.meta.ancestralHall.name}</h3>
              <p>{data.meta.ancestralHall.address}</p>
              <a
                href={`https://www.google.com/maps?q=${data.meta.ancestralHall.lat},${data.meta.ancestralHall.lng}`}
                target="_blank"
                rel="noreferrer"
              >
                Mở trên Google Maps ({data.meta.ancestralHall.lat}, {data.meta.ancestralHall.lng})
              </a>
            </div>
          )}
          <div className="geo-list">
            {data.members.filter((m) => m.burialPlace?.lat).map((m) => (
              <div key={m.id} className="geo-card">
                <strong>Mộ phần: {m.name} (Đời {m.generation})</strong>
                <p>{m.burialPlace?.name}</p>
                <a
                  href={`https://www.google.com/maps?q=${m.burialPlace?.lat},${m.burialPlace?.lng}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Xem vị trí ({m.burialPlace?.lat}, {m.burialPlace?.lng})
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'xungho' && (
        <div className="panel">
          <h2>Tra cứu Xưng hô Việt Nam</h2>
          <div className="kin-row">
            <select value={kinA} onChange={(e) => setKinA(e.target.value)}>
              {data.members.map((m) => <option key={m.id} value={m.id}>{displayName(m)} (Đời {m.generation})</option>)}
            </select>
            <span>với</span>
            <select value={kinB} onChange={(e) => setKinB(e.target.value)}>
              {data.members.map((m) => <option key={m.id} value={m.id}>{displayName(m)} (Đời {m.generation})</option>)}
            </select>
          </div>
          {byId.get(kinA) && byId.get(kinB) && (
            <div className="kin-result">
              {computeKinship(byId.get(kinA)!, byId.get(kinB)!, byId)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
