/** Settings page: the signed-in administrator and sign out. */
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Info, LogOut } from 'lucide-react'
import officeImg from '@/assets/office.jpg'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { useAuth } from '@/context/AuthContext'

export default function SettingsPage() {
  const { admin, signOut } = useAuth()
  const nav = useNavigate()

  return (
    <>
      <PageHeader title="Settings" text="Your administrator account." image={officeImg} />
      <section className="card">
        <div className="setrow first">
          <div className="row-i">
            <Avatar name={admin?.name ?? 'Admin'} size={48} />
            <div>
              <b>{admin?.name}</b>
              <p>{admin?.email}, Administrator</p>
            </div>
          </div>
          <Button
            variant="plain"
            size="sm"
            icon={<LogOut size={16} />}
            onClick={() => {
              signOut()
              toast.success('Signed out')
              nav('/login')
            }}
          >
            Sign out
          </Button>
        </div>
        <div className="pad">
          <div className="alert info">
            <Info size={18} aria-hidden />
            <span>
              This console only manages door access. The existing punch-in and punch-out attendance functionality is
              not modified.
            </span>
          </div>
        </div>
      </section>
    </>
  )
}
