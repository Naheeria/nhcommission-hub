import { useState } from 'react';
import { useAuthContext } from '../context/AuthContext';
import { useDoc } from '../hooks/useDoc';
import { escapeHtml } from '../utils/markdown';

export default function TopBar({ onOpenSettings }) {
  const { user, isAdmin, login, logout } = useAuthContext();
  const { data: settings } = useDoc('config', 'site');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    try {
      setError('');
      await login(email, password);
      setEmail('');
      setPassword('');
    } catch {
      setError('로그인 실패');
    }
  };

  const bannerUrl = settings?.bannerUrl || '';
  const avatarUrl = settings?.avatarUrl || '';
  const siteName = settings?.siteName || 'Writing Commission';
  const siteSub = settings?.siteSub || '글 커미션 안내';

  const markClass = `brand-mark${avatarUrl ? ' has-image' : ''}`;
  const markStyle = avatarUrl ? { backgroundImage: `url('${escapeHtml(avatarUrl)}')` } : {};

  return (
    <>
      <div className={`card banner-card${bannerUrl ? ' visible' : ''}`}>
        {bannerUrl && <img className="banner-img" src={bannerUrl} alt="" />}
      </div>
      <div className="card topbar">
        <div className="brand">
          <div className={markClass} style={markStyle}></div>
          <div>
            <div className="brand-name">{siteName}</div>
            <div className="brand-sub">{siteSub}</div>
          </div>
        </div>
        <div className="top-tools">
          {isAdmin && (
            <button
              className="btn btn-ghost btn-icon"
              onClick={onOpenSettings}
              title="사이트 설정"
            >
              ⚙
            </button>
          )}
          <div id="loginArea">
            {user ? (
              <button className="btn btn-ghost btn-sm" onClick={logout}>
                편집 종료
              </button>
            ) : (
              <div className="login-form">
                <input
                  type="email"
                  placeholder="이메일"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
                <input
                  type="password"
                  placeholder="비밀번호"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
                <button className="btn btn-ghost btn-sm" onClick={handleLogin}>
                  입장
                </button>
                {error && <span style={{ color: 'var(--danger)', fontSize: 11 }}>{error}</span>}
              </div>
            )}
          </div>
          <button className="btn btn-ghost btn-icon" onClick={toggleTheme} title="테마">
            ◐
          </button>
        </div>
      </div>
    </>
  );
}

function toggleTheme() {
  const cur = document.documentElement.dataset.theme;
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  localStorage.setItem('theme', next);
}
