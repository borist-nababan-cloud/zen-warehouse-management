import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { useAuthUser, useUpdatePassword, useUpdateFullName } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Lock, ArrowLeft, AlertCircle, ShieldCheck, RefreshCw, UserCog, Save } from 'lucide-react'
import { toast } from 'sonner'
import { DashboardLayout } from '@/components/layout/Sidebar'
import { useEffect } from 'react'

// ============================================
// FORM VALIDATION SCHEMA
// ============================================

const profileSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter')
    .max(100, 'Nama lengkap maksimal 100 karakter'),
})

type ProfileFormValues = z.infer<typeof profileSchema>

const passwordSchema = z.object({
  password: z.string().min(6, 'Kata sandi minimal 6 karakter'),
  confirmPassword: z.string().min(6, 'Kata sandi minimal 6 karakter'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Konfirmasi kata sandi tidak cocok',
  path: ['confirmPassword'],
})

type PasswordFormValues = z.infer<typeof passwordSchema>

// ============================================
// COMPONENT
// ============================================

export function ChangePasswordPage() {
  const navigate = useNavigate()
  const { user: currentUser, isLoading: authLoading } = useAuthUser()
  const updatePassword = useUpdatePassword()
  const updateFullName = useUpdateFullName()

  const [provider, setProvider] = useState<string | null>(null)
  const [checkingProvider, setCheckingProvider] = useState(true)

  // Detect whether user authenticated via Google OAuth or Email-Password
  useEffect(() => {
    async function detectAuthProvider() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          const isGoogle =
            user.app_metadata?.provider === 'google' ||
            user.app_metadata?.providers?.includes('google') ||
            user.identities?.some((id) => id.provider === 'google')

          setProvider(isGoogle ? 'google' : 'email')
        }
      } catch (err) {
        console.warn('Failed to detect auth provider:', err)
      } finally {
        setCheckingProvider(false)
      }
    }

    detectAuthProvider()
  }, [])

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: currentUser?.full_name || '',
    },
  })

  useEffect(() => {
    if (currentUser?.full_name !== undefined) {
      profileForm.reset({ full_name: currentUser.full_name || '' })
    }
  }, [currentUser?.full_name, profileForm])

  const form = useForm<PasswordFormValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  })

  const onSubmitProfile = async (values: ProfileFormValues) => {
    try {
      const result = await updateFullName.mutateAsync(values.full_name)
      if (result.isSuccess) {
        toast.success('Nama lengkap berhasil diperbarui!')
      } else {
        toast.error(result.error || 'Gagal memperbarui nama lengkap')
      }
    } catch (error) {
      toast.error('Terjadi kesalahan saat memperbarui nama lengkap')
      console.error(error)
    }
  }

  const onSubmit = async (values: PasswordFormValues) => {
    try {
      const result = await updatePassword.mutateAsync(values.password)

      if (result.isSuccess) {
        toast.success('Kata sandi berhasil diperbarui!')
        form.reset({ password: '', confirmPassword: '' })
      } else {
        toast.error(result.error || 'Gagal memperbarui kata sandi')
      }
    } catch (error) {
      toast.error('Terjadi kesalahan yang tidak terduga')
      console.error(error)
    }
  }

  const isGoogleUser = provider === 'google' || currentUser?.provider === 'google'
  const isLoading = authLoading || checkingProvider

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 max-w-4xl mx-auto">
        {/* Header Title */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl md:text-2xl font-bold font-serif text-zen-charcoal tracking-wide">
              Akun Saya
            </h2>
            <p className="text-xs md:text-sm text-zen-charcoal/65 mt-0.5">
              Kelola profil nama lengkap dan keamanan kata sandi akun Anda.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => navigate('/dashboard')}
            className="rounded-xl border-zen-border text-zen-charcoal hover:bg-zen-sand/20 text-xs shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
            Kembali ke Dasbor
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* ====================================================
             CARD 1: PROFIL PENGGUNA (ALL USERS: EMAIL & GOOGLE)
             ==================================================== */}
          <Card className="w-full bg-white dark:bg-zen-stone rounded-3xl border border-zen-border shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2.5 mb-1">
                <div className="p-2 rounded-xl bg-zen-matcha/15 text-zen-moss">
                  <UserCog className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold font-serif text-zen-charcoal">
                    Profil Pengguna
                  </CardTitle>
                  <CardDescription className="text-xs text-zen-charcoal/65">
                    Identitas ini digunakan pada aplikasi dan tanda tangan cetakan dokumen.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <form onSubmit={profileForm.handleSubmit(onSubmitProfile)}>
              <CardContent className="space-y-4 pt-1">
                <div className="rounded-2xl bg-zen-linen/60 dark:bg-black/20 border border-zen-border/70 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zen-charcoal/65">Email Akun</span>
                    <span className="font-mono font-medium text-zen-charcoal truncate">
                      {currentUser?.email || '-'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zen-charcoal/65">Outlet / Cabang</span>
                    <span className="font-medium text-zen-charcoal text-right">
                      {currentUser?.outlet?.name_outlet || currentUser?.kode_outlet || '-'}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="full_name" className="text-xs font-semibold text-zen-charcoal">
                    Nama Lengkap
                  </Label>
                  <Input
                    id="full_name"
                    type="text"
                    placeholder="Masukkan nama lengkap Anda"
                    disabled={authLoading || updateFullName.isPending}
                    className="rounded-xl border-zen-border bg-zen-linen/30 dark:bg-black/20 focus-visible:ring-zen-matcha"
                    {...profileForm.register('full_name')}
                  />
                  {profileForm.formState.errors.full_name && (
                    <p className="text-xs text-red-600">
                      {profileForm.formState.errors.full_name.message}
                    </p>
                  )}
                  <p className="text-[11px] text-zen-charcoal/65 leading-relaxed">
                    Perubahan nama akan langsung tampil di cetakan Purchase Order (PO), Goods Receipt (GR), STO, dan laporan lainnya.
                  </p>
                </div>
              </CardContent>

              <CardFooter className="flex justify-end gap-3 pt-3">
                <Button
                  type="submit"
                  disabled={authLoading || updateFullName.isPending}
                  className="bg-zen-matcha hover:bg-zen-moss text-white font-semibold rounded-xl shadow-xs text-xs px-5"
                >
                  <Save className="h-3.5 w-3.5 mr-1.5" />
                  {updateFullName.isPending ? 'Menyimpan...' : 'Simpan Nama'}
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* ====================================================
             CARD 2: KEAMANAN & KATA SANDI
             ==================================================== */}
          <div className="w-full">
            {isLoading ? (
              <Card className="w-full bg-white dark:bg-zen-stone rounded-3xl border border-zen-border shadow-xs p-8 text-center">
                <RefreshCw className="h-6 w-6 text-zen-matcha animate-spin mx-auto mb-3" />
                <p className="text-xs text-zen-charcoal/70">Memeriksa metode autentikasi akun...</p>
              </Card>
            ) : isGoogleUser ? (
              /* ====================================================
                 GOOGLE OAUTH NOTICE - PASSWORD CHANGE DISABLED
                 ==================================================== */
              <Card className="w-full bg-white dark:bg-zen-stone rounded-3xl border border-zen-border shadow-xs overflow-hidden">
                <CardHeader className="text-center pb-2 pt-6">
                  <div className="mx-auto w-14 h-14 rounded-2xl bg-white dark:bg-zen-linen/10 border border-zen-border shadow-xs flex items-center justify-center mb-3">
                    <svg className="h-7 w-7" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                  </div>
                  <CardTitle className="text-xl font-bold font-serif text-zen-charcoal">
                    Masuk via Akun Google
                  </CardTitle>
                  <CardDescription className="text-xs text-zen-charcoal/65 mt-1">
                    Akun Anda terhubung dengan Google OAuth
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4 pt-2 pb-6">
                  <div className="rounded-2xl bg-zen-sand/20 border border-zen-sand/40 p-4 text-xs text-zen-charcoal space-y-2">
                    <div className="flex items-center gap-2 font-semibold text-zen-charcoal">
                      <ShieldCheck className="h-4 w-4 text-zen-matcha shrink-0" />
                      <span>Keamanan Dikelola Oleh Google</span>
                    </div>
                    <p className="text-zen-charcoal/80 leading-relaxed">
                      Anda masuk ke aplikasi ini menggunakan akun Google{' '}
                      <strong className="text-zen-charcoal">{currentUser?.email}</strong>.
                      Kata sandi Anda dikelola dan diamankan sepenuhnya oleh Google, sehingga fitur ubah kata sandi lokal tidak berlaku untuk akun ini.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/60 p-3.5 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
                    <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      Perubahan kata sandi lokal hanya berlaku untuk pengguna yang terdaftar secara manual dengan metode <strong>Email &amp; Kata Sandi</strong>.
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              /* ====================================================
                 EMAIL-PASSWORD USER - PASSWORD FORM ENABLED
                 ==================================================== */
              <Card className="w-full bg-white dark:bg-zen-stone rounded-3xl border border-zen-border shadow-xs">
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2.5 mb-1">
                    <div className="p-2 rounded-xl bg-zen-matcha/15 text-zen-moss">
                      <Lock className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg font-bold font-serif text-zen-charcoal">
                        Ubah Kata Sandi
                      </CardTitle>
                      <CardDescription className="text-xs text-zen-charcoal/65">
                        Untuk akun email: {currentUser?.email}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <CardContent className="space-y-4 pt-1">
                    {/* Password Field */}
                    <div className="space-y-1.5">
                      <Label htmlFor="password" className="text-xs font-semibold text-zen-charcoal">
                        Kata Sandi Baru
                      </Label>
                      <Input
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        className="rounded-xl border-zen-border bg-zen-linen/30 dark:bg-black/20 focus-visible:ring-zen-matcha"
                        {...form.register('password')}
                      />
                      {form.formState.errors.password && (
                        <p className="text-xs text-red-600">
                          {form.formState.errors.password.message}
                        </p>
                      )}
                    </div>

                    {/* Confirm Password Field */}
                    <div className="space-y-1.5">
                      <Label htmlFor="confirmPassword" className="text-xs font-semibold text-zen-charcoal">
                        Konfirmasi Kata Sandi Baru
                      </Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        placeholder="••••••••"
                        className="rounded-xl border-zen-border bg-zen-linen/30 dark:bg-black/20 focus-visible:ring-zen-matcha"
                        {...form.register('confirmPassword')}
                      />
                      {form.formState.errors.confirmPassword && (
                        <p className="text-xs text-red-600">
                          {form.formState.errors.confirmPassword.message}
                        </p>
                      )}
                    </div>
                  </CardContent>

                  <CardFooter className="flex justify-end gap-3 pt-3">
                    <Button
                      type="submit"
                      disabled={updatePassword.isPending}
                      className="bg-zen-matcha hover:bg-zen-moss text-white font-semibold rounded-xl shadow-xs text-xs px-5"
                    >
                      {updatePassword.isPending ? 'Memperbarui...' : 'Simpan Kata Sandi'}
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
