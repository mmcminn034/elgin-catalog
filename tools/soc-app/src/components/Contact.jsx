import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { CONTACT_URL } from '../config.js'

// "Contact PolForge": a real link only when CONTACT_URL is configured; otherwise it opens the in-app demo-request panel (collects nothing).
export default function ContactButton({ size = 'md', className = '', onClick, label = 'Contact PolForge' }) {
  const cls = 'btn-primary ' + (size === 'sm' ? 'px-3 py-1.5 text-sm ' : size === 'lg' ? 'px-5 py-3 text-lg ' : '') + className
  if (CONTACT_URL) return <a href={CONTACT_URL} className={cls} onClick={onClick}><Mail size={size === 'sm' ? 15 : 18} aria-hidden="true" />{label}</a>
  return <Link to="/value" state={{ cta: Date.now() }} className={cls} onClick={onClick}><Mail size={size === 'sm' ? 15 : 18} aria-hidden="true" />{label}</Link>
}
