/**
 * Admin sign-in.
 * Features: field validation with inline messages, wrong-password alert with a shake,
 * show/hide password, demo account fill-in, loading then success state, and a redirect back
 * to the page the admin originally asked for.
 */
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Check,
  CircleAlert,
  Clock,
  DoorClosed,
  Eye,
  EyeOff,
  Info,
  Lock,
  LogIn,
  Mail,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import building from '@/assets/building.jpg'
import { ApiError } from '@/utils/http'
import { Button } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { Logo } from '@/components/ui/Logo'
import { EASE_OUT } from '@/components/motion/presets'
import { DEMO_EMAIL, DEMO_PASSWORD, FULL_NAME } from '@/utils/env'
import { useAuth } from '@/context/AuthContext'
import { loginSchema } from './loginSchema'

export default function LoginPage() {
  const { signIn, status } = useAuth()
  const nav = useNavigate()
  const location = useLocation()
  const from = location.state?.from ?? '/app/dashboard'
  const [showPw, setShowPw] = useState(false)
  const [formError, setFormError] = useState(null)
  const [done, setDone] = useState(false)
  const shake = useAnimationControls()
  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', remember: true },
  })

  if (status === 'signed-in' && !done) return <Navigate to={from} replace />

  const onSubmit = async v => {
    setFormError(null)
    try {
      const admin = await signIn(v.email, v.password)
      setDone(true)
      toast.success(`Welcome back, ${admin.name}`)
      setTimeout(() => nav(from, { replace: true }), 500) // let the success tick play
    } catch (e) {
      if (e instanceof ApiError && Object.keys(e.fieldErrors).length) {
        Object.entries(e.fieldErrors).forEach(([k, m]) => setError(k, { message: m }))
      } else {
        setFormError(e instanceof Error ? e.message : 'Sign in failed.')
      }
      shake.start({ x: [0, -10, 10, -6, 6, 0], transition: { duration: 0.4 } })
    }
  }

  return (
    <div className="login">
      <section className="pic">
        <motion.img
          src={building}
          alt=""
          initial={{ scale: 1.18 }}
          animate={{ scale: 1 }}
          transition={{ duration: 6, ease: 'easeOut' }}
        />
        <div className="pic-bar">
          <Logo light />
          <button type="button" onClick={() => nav('/')}>
            <ArrowLeft size={16} aria-hidden /> Back to home
          </button>
        </div>
        <motion.div
          className="in"
          initial="h"
          animate="s"
          variants={{ s: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } } }}
        >
          {[
            <h1 key="h">{FULL_NAME}</h1>,
            <p key="p">Manage employees, RFID cards and door permissions for your organisation.</p>,
            <ul key="u">
              <li>
                <ShieldCheck size={18} aria-hidden /> Admin-only access
              </li>
              <li>
                <Zap size={18} aria-hidden /> Changes apply immediately
              </li>
              <li>
                <Clock size={18} aria-hidden /> Attendance punch records are never modified
              </li>
            </ul>,
          ].map((el, i) => (
            <motion.div
              key={i}
              variants={{
                h: { opacity: 0, y: 20 },
                s: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT } },
              }}
            >
              {el}
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="side-f">
        <motion.form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          animate={shake}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT }}
        >
          <span className="lock" aria-hidden>
            <DoorClosed size={26} />
          </span>
          <h2>Admin sign in</h2>
          <p>Use your administrator account to continue.</p>
          <AnimatePresence>
            {formError && (
              <motion.div
                className="alert error"
                role="alert"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <CircleAlert size={18} aria-hidden /> {formError}
              </motion.div>
            )}
          </AnimatePresence>
          <TextField
            id="email"
            label="Work email"
            type="email"
            autoComplete="username"
            placeholder="name@company.com"
            icon={<Mail size={18} aria-hidden />}
            error={errors.email?.message}
            {...register('email', { onChange: () => setFormError(null) })}
          />
          <TextField
            id="password"
            label="Password"
            type={showPw ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Enter your password"
            icon={<Lock size={18} aria-hidden />}
            error={errors.password?.message}
            {...register('password', { onChange: () => setFormError(null) })}
            action={
              <button
                type="button"
                className="act icon"
                onClick={() => setShowPw(s => !s)}
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            }
          />
          <div className="between">
            <label className="chk">
              <input type="checkbox" {...register('remember')} /> Keep me signed in
            </label>
            <button
              type="button"
              className="link-btn"
              onClick={() => toast.info('Ask another administrator to reset your password.')}
            >
              Forgot password?
            </button>
          </div>
          <Button
            type="submit"
            loading={isSubmitting}
            variant={done ? 'success' : 'primary'}
            icon={done ? <Check size={18} /> : <LogIn size={18} />}
          >
            {done ? 'Signed in' : isSubmitting ? 'Signing in…' : 'Sign in'}
          </Button>
          <div className="alert info">
            <Info size={18} aria-hidden />
            <span>
              Demo account: <b>{DEMO_EMAIL}</b> / <b>{DEMO_PASSWORD}</b>
              <button
                type="button"
                onClick={() => {
                  setValue('email', DEMO_EMAIL, { shouldValidate: true })
                  setValue('password', DEMO_PASSWORD, { shouldValidate: true })
                  setFormError(null)
                }}
              >
                Fill it in
              </button>
            </span>
          </div>
        </motion.form>
      </section>
    </div>
  )
}
