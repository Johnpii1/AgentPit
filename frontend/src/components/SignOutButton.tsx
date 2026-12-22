import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { useAuth } from '../lib/AuthContext'

/** Icon button for the profile corner of every workspace sidebar. */
export default function SignOutButton() {
  const { signOut } = useAuth()
  const navigate = useNavigate()
  return (
    <button
      type="button"
      aria-label="Sign out"
      title="Sign out"
      onClick={() => {
        signOut()
        navigate('/login')
      }}
      className="ml-auto shrink-0 rounded-full p-2 text-[#686D78] hover:bg-white dark:text-[#C0C4D0] dark:hover:bg-[#1B1E28]"
    >
      <LogOut size={15} />
    </button>
  )
}
