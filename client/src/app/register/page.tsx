'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  User, Shield, Scale, Mail, Lock, Phone,
  MapPin, Globe, Briefcase, GraduationCap,
  ArrowRight, ArrowLeft, CheckCircle
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { authService } from '@/services/api';

const registerSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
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
      <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        {...props}
        style={{
          width: '100%', height: '38px', padding: '0 12px', boxSizing: 'border-box' as const,
          border: error ? '1px solid #dc2626' : '1px solid #d1d5db',
          borderRadius: '6px', fontSize: '13px', color: '#111827',
          outline: 'none', background: '#ffffff'
        }}
      />
      {error && <p style={{ fontSize: '11px', color: '#dc2626', marginTop: '4px' }}>{error}</p>}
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
    } catch (err: any) {
      const msg = err?.response?.data?.error || err?.message || 'Registration failed. Please try again.';
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f9fafb', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <header style={{ background: '#ffffff', borderBottom: '1px solid #e5e7eb', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
          <div style={{ width: '28px', height: '28px', background: '#01411C', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Scale size={14} color="white" />
          </div>
          <span style={{ fontSize: '14px', fontWeight: '700', color: '#01411C' }}>QanoonBridge</span>
        </Link>
        <Link href="/login" style={{ fontSize: '13px', color: '#6b7280', textDecoration: 'none' }}>
          Already have an account? Sign in
        </Link>
      </header>

      <div style={{ flex: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ width: '100%', maxWidth: '640px' }}>

          {/* Role Selection */}
          {!role ? (
            <div>
              <div style={{ marginBottom: '28px' }}>
                <h1 style={{ fontSize: '22px', fontWeight: '700', color: '#111827', margin: '0 0 8px', letterSpacing: '-0.01em' }}>
                  Create an account
                </h1>
                <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>
                  Select your role to begin registration
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                {[
                  { type: 'citizen' as const, title: 'Citizen', description: 'Access legal guidance and find verified lawyers near you.', icon: User },
                  { type: 'lawyer' as const, title: 'Legal Practitioner', description: 'Join as a verified advocate and manage your cases.', icon: Shield },
                ].map(({ type, title, description, icon: Icon }) => (
                  <button
                    key={type}
                    onClick={() => setRole(type)}
                    style={{
                      padding: '20px', background: '#ffffff', border: '1px solid #e5e7eb',
                      borderRadius: '8px', cursor: 'pointer', textAlign: 'left',
                      transition: 'border-color 0.15s'
                    }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = '#01411C')}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = '#e5e7eb')}
                  >
                    <div style={{ width: '32px', height: '32px', background: '#f0faf4', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                      <Icon size={16} color="#01411C" />
                    </div>
                    <p style={{ fontSize: '14px', fontWeight: '600', color: '#111827', margin: '0 0 6px' }}>{title}</p>
                    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0, lineHeight: '1.5' }}>{description}</p>
                  </button>
                ))}
              </div>

              <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: '#6b7280' }}>
                Already have an account?{' '}
                <Link href="/login" style={{ color: '#01411C', fontWeight: '600', textDecoration: 'none' }}>
                  Sign in
                </Link>
              </p>
            </div>
          ) : (
            <div>
              {/* Form Header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
                <button
                  onClick={() => setRole(null)}
                  style={{
                    width: '32px', height: '32px', background: '#ffffff', border: '1px solid #e5e7eb',
                    borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', color: '#374151', flexShrink: 0
                  }}
                >
                  <ArrowLeft size={15} />
                </button>
                <div>
                  <h1 style={{ fontSize: '18px', fontWeight: '700', color: '#111827', margin: '0 0 3px', letterSpacing: '-0.01em' }}>
                    Register as {role === 'lawyer' ? 'Legal Practitioner' : 'Citizen'}
                  </h1>
                  <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
                    Complete all required fields to submit your registration
                  </p>
                </div>
              </div>

              {/* Form Card */}
              <div className="crm-card" style={{ padding: '24px' }}>
                <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {/* Base Fields */}
                  <div>
                    <h3 style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 14px', paddingBottom: '10px', borderBottom: '1px solid #f3f4f6' }}>
                      Personal Information
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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
                      <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
                        <h3 style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 14px' }}>
                          Professional Credentials
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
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

                      <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '16px' }}>
                        <h3 style={{ fontSize: '12px', fontWeight: '600', color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 14px' }}>
                          Service Jurisdiction
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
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

                  <div style={{ paddingTop: '8px', display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn-primary"
                      style={{ padding: '10px 24px' }}
                    >
                      {isLoading ? 'Submitting...' : (
                        <>Submit Registration <ArrowRight size={14} /></>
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
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', color: '#6b7280' }}>
        Loading...
      </div>
    }>
      <RegisterContent />
    </Suspense>
  );
}
