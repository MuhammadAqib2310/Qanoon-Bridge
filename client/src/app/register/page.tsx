'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { User, Shield, Scale, ArrowRight, ArrowLeft } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { authService } from '@/services/api';

const registerSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().min(1, 'Email is required').includes('@', { message: 'Invalid email address' }),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  phone: z.string().min(10, 'Invalid phone number'),
  bar_license_no: z.string().optional(),
  specialization: z.string().optional(),
  experience_years: z.any().optional(),
  service_city: z.string().optional(),
  service_district: z.string().optional(),
  service_province: z.string().optional(),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

function FieldInput({
  label, placeholder, type = 'text', error, ...props
}: {
  label: string; placeholder: string; type?: string; error?: string;
  [key: string]: unknown;
}) {
  return (
    <div>
      <label style={{
        display: 'block', fontSize: '12px', fontWeight: '600',
        color: 'var(--text-primary)', marginBottom: '6px'
      }}>
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        {...props}
        style={{
          width: '100%', height: '38px', padding: '0 12px',
          boxSizing: 'border-box' as const,
          border: error ? '1.5px solid #E11D48' : '1.5px solid var(--border)',
          borderRadius: 'var(--radius-sm)', fontSize: '13px',
          color: 'var(--text-primary)', outline: 'none',
          background: 'var(--surface)', fontFamily: 'var(--font-sans)',
          transition: 'border-color 0.15s',
        }}
        onFocus={e => (e.currentTarget.style.borderColor = 'var(--primary)')}
        onBlur={e => (e.currentTarget.style.borderColor = error ? '#E11D48' : 'var(--border)')}
      />
      {error && (
        <p style={{ fontSize: '11px', color: '#E11D48', marginTop: '4px' }}>{error}</p>
      )}
    </div>
  );
}

function RegisterContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [role, setRole] = useState<'citizen' | 'lawyer' | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam === 'citizen' || roleParam === 'lawyer') {
      setRole(roleParam as 'citizen' | 'lawyer');
    }
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
  });

  const onSubmit: SubmitHandler<RegisterFormValues> = async (data) => {
    setIsLoading(true);
    try {
      await authService.register({
        ...data,
        role: role as 'citizen' | 'lawyer',
        experience_years: data.experience_years ? Number(data.experience_years) : undefined,
      });
      toast.success('Registration submitted! Please sign in.');
      router.push('/login');
    } catch (err: unknown) {
      const e = err as { response?: { data?: { error?: string } }; message?: string };
      const msg = e?.response?.data?.error || e?.message || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', fontFamily: 'var(--font-sans)' }}>
      {/* Header */}
      <header style={{
        background: 'var(--surface)', borderBottom: '1px solid var(--border)',
        padding: '0 24px', height: '56px', display: 'flex',
        alignItems: 'center', justifyContent: 'space-between',
        boxShadow: 'var(--shadow-xs)'
      }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{
            width: '30px', height: '30px', background: 'var(--primary)',
            borderRadius: 'var(--radius-sm)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-primary)'
          }}>
            <Scale size={15} color="white" />
          </div>
          <span style={{
            fontSize: '15px', fontWeight: '800', color: 'var(--primary)',
            letterSpacing: '-0.02em', fontFamily: 'var(--font-display)'
          }}>
            QanoonBridge
          </span>
        </Link>
        <Link href="/login" style={{
          fontSize: '13px', color: 'var(--text-secondary)',
          textDecoration: 'none', fontWeight: '500'
        }}>
          Already have an account?{' '}
          <span style={{ color: 'var(--primary)', fontWeight: '700' }}>Sign in</span>
        </Link>
      </header>

      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: '640px' }}>

          {/* Role Selection */}
          {!role ? (
            <div>
              <div style={{ marginBottom: '32px' }}>
                <h1 style={{
                  fontSize: '24px', fontWeight: '800', color: 'var(--text-primary)',
                  margin: '0 0 8px', letterSpacing: '-0.02em',
                  fontFamily: 'var(--font-display)'
                }}>
                  Create an account
                </h1>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', margin: 0 }}>
                  Select your role to begin registration on QanoonBridge
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                {[
                  {
                    type: 'citizen' as const,
                    title: 'Citizen',
                    description: 'Access legal guidance and find verified lawyers near you.',
                    icon: User,
                  },
                  {
                    type: 'lawyer' as const,
                    title: 'Legal Practitioner',
                    description: 'Join as a verified advocate and manage your cases.',
                    icon: Shield,
                  },
                ].map(({ type, title, description, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => setRole(type)}
                    style={{
                      padding: '24px 20px',
                      background: 'var(--surface)',
                      border: '1.5px solid var(--border)',
                      borderRadius: 'var(--radius-lg)',
                      cursor: 'pointer', textAlign: 'left',
                      transition: 'all 0.2s',
                      boxShadow: 'var(--shadow-sm)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = 'var(--primary)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = 'var(--border)';
                      e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{
                      width: '40px', height: '40px',
                      background: 'var(--primary-subtle)',
                      border: '1px solid var(--primary-border)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex', alignItems: 'center',
                      justifyContent: 'center', marginBottom: '16px'
                    }}>
                      <Icon size={18} color="var(--primary)" />
                    </div>
                    <p style={{
                      fontSize: '15px', fontWeight: '700',
                      color: 'var(--text-primary)', margin: '0 0 6px',
                      fontFamily: 'var(--font-display)'
                    }}>
                      {title}
                    </p>
                    <p style={{
                      fontSize: '12px', color: 'var(--text-secondary)',
                      margin: 0, lineHeight: '1.6'
                    }}>
                      {description}
                    </p>
                  </button>
                ))}
              </div>

              <p style={{
                textAlign: 'center', marginTop: '24px',
                fontSize: '13px', color: 'var(--text-secondary)'
              }}>
                Already have an account?{' '}
                <Link href="/login" style={{
                  color: 'var(--primary)', fontWeight: '700', textDecoration: 'none'
                }}>
                  Sign in
                </Link>
              </p>
            </div>
          ) : (
            <div>
              {/* Form Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '28px' }}>
                <button
                  onClick={() => setRole(null)}
                  style={{
                    width: '36px', height: '36px',
                    background: 'var(--surface)',
                    border: '1.5px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: 'var(--text-secondary)', flexShrink: 0,
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = 'var(--primary)';
                    e.currentTarget.style.color = 'var(--primary)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--border)';
                    e.currentTarget.style.color = 'var(--text-secondary)';
                  }}
                >
                  <ArrowLeft size={16} />
                </button>
                <div>
                  <h1 style={{
                    fontSize: '20px', fontWeight: '800',
                    color: 'var(--text-primary)', margin: '0 0 3px',
                    letterSpacing: '-0.02em', fontFamily: 'var(--font-display)'
                  }}>
                    Register as {role === 'lawyer' ? 'Legal Practitioner' : 'Citizen'}
                  </h1>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
                    Complete all required fields to submit your registration
                  </p>
                </div>
              </div>

              {/* Form Card */}
              <div className="crm-card" style={{ padding: '28px' }}>
                <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                  {/* Personal Information */}
                  <div>
                    <h3 style={{
                      fontSize: '11px', fontWeight: '700',
                      color: 'var(--text-muted)', textTransform: 'uppercase',
                      letterSpacing: '0.08em', margin: '0 0 16px',
                      paddingBottom: '10px', borderBottom: '1px solid var(--border)'
                    }}>
                      Personal Information
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                      <FieldInput
                        label="Full Name"
                        placeholder="As per CNIC"
                        error={errors.full_name?.message}
                        {...register('full_name')}
                      />
                      <FieldInput
                        label="Email Address"
                        placeholder="name@example.com"
                        type="email"
                        error={errors.email?.message}
                        {...register('email')}
                      />
                      <FieldInput
                        label="Mobile Number"
                        placeholder="+92 300 0000000"
                        type="tel"
                        error={errors.phone?.message}
                        {...register('phone')}
                      />
                      <FieldInput
                        label="Password"
                        placeholder="Min. 6 characters"
                        type="password"
                        error={errors.password?.message}
                        {...register('password')}
                      />
                    </div>
                  </div>

                  {/* Lawyer-specific fields */}
                  {role === 'lawyer' && (
                    <>
                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                        <h3 style={{
                          fontSize: '11px', fontWeight: '700',
                          color: 'var(--text-muted)', textTransform: 'uppercase',
                          letterSpacing: '0.08em', margin: '0 0 16px'
                        }}>
                          Professional Credentials
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                          <FieldInput
                            label="Bar License Number"
                            placeholder="e.g. PBC-12345"
                            error={errors.bar_license_no?.message}
                            {...register('bar_license_no')}
                          />
                          <FieldInput
                            label="Primary Specialization"
                            placeholder="e.g. Criminal Law"
                            error={errors.specialization?.message}
                            {...register('specialization')}
                          />
                          <FieldInput
                            label="Years in Practice"
                            placeholder="e.g. 5"
                            type="number"
                            error={errors.experience_years?.message as string}
                            {...register('experience_years')}
                          />
                        </div>
                      </div>

                      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                        <h3 style={{
                          fontSize: '11px', fontWeight: '700',
                          color: 'var(--text-muted)', textTransform: 'uppercase',
                          letterSpacing: '0.08em', margin: '0 0 16px'
                        }}>
                          Service Jurisdiction
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                          <FieldInput
                            label="City"
                            placeholder="e.g. Lahore"
                            {...register('service_city')}
                          />
                          <FieldInput
                            label="District"
                            placeholder="e.g. Lahore"
                            {...register('service_district')}
                          />
                          <FieldInput
                            label="Province"
                            placeholder="e.g. Punjab"
                            {...register('service_province')}
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div style={{ paddingTop: '4px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn-primary"
                      style={{ padding: '11px 28px', fontSize: '14px' }}
                    >
                      {isLoading ? 'Submitting...' : (
                        <>Submit Registration <ArrowRight size={15} /></>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={
      <div style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: '14px', color: 'var(--text-secondary)',
        background: 'var(--bg)'
      }}>
        Loading...
      </div>
    }>
      <RegisterContent />
    </Suspense>
  );
}
