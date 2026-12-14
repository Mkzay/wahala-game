import { Dropdown } from './Dropdown'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { isSoundEnabled, setSoundEnabled } from '../../lib/sound'
import { Icon, type IconName } from './Icon'
import { ConfirmModal } from './ConfirmModal'

const mobileNavItems: Array<{ label: string; path: string; icon: IconName }> = [
  { label: 'Home', path: '/home', icon: 'home' },
  { label: 'Rooms', path: '/rooms', icon: 'rooms' },
  { label: 'Ranks', path: '/leaderboard', icon: 'rank' },
  { label: 'History', path: '/history', icon: 'history' },
  { label: 'Rules', path: '/rulebook', icon: 'book' },
]

export function DashboardNavBar() {
  const location = useLocation()
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled())
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)
  const handleLogout = () => setShowLogoutConfirm(true)
  const confirmLogout = () => { logout(); navigate('/auth') }
  const toggleSound = () => { const next = !soundOn; setSoundOn(next); setSoundEnabled(next) }

  return <>
    <header className="mh-nav">
      <Link className="mh-logo" to="/home">WAHALA!</Link>
      <nav>{mobileNavItems.map(item=><Link key={item.path} to={item.path} aria-current={location.pathname===item.path?'page':undefined}>
        <Icon name={item.icon}/>{item.label}</Link>)}</nav>
      <button type="button" onClick={toggleSound} aria-label={soundOn?'Mute game sounds':'Enable game sounds'}><Icon name={soundOn?'sound':'mute'}/></button>
      <Dropdown label="Player menu" value={(user?.username||'Player').slice(0,2).toUpperCase()}>
        <Link to="/profile/preview-user"><Icon name="users"/>Profile</Link>
        <Link to="/settings"><Icon name="settings"/>Settings</Link>
        {import.meta.env.DEV && <Link to="/spectate"><Icon name="eye"/>Watch live</Link>}
        <button type="button" onClick={handleLogout}><Icon name="logout"/>Log out</button>
      </Dropdown>
    </header>
    <ConfirmModal
      open={showLogoutConfirm}
      title="Log Out?"
      message="You'll need to sign back in to access your decks and rooms."
      confirmLabel="Log Out"
      cancelLabel="Stay"
      variant="danger"
      onConfirm={confirmLogout}
      onCancel={() => setShowLogoutConfirm(false)}
    />
  </>
}
