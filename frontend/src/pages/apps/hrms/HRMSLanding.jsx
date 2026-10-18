import { Link } from 'react-router-dom';
import {
  Users, Building2, Calendar, FileText, Wallet, Receipt,
  CheckCircle2, ArrowRight, Sparkles, Shield, Zap,
} from 'lucide-react';
import HRMSAuthLayout from '../../../layouts/HRMSAuthLayout.jsx';

const FEATURES = [
  { icon: Users, title: 'Employee Management', desc: 'Add, edit, and organize your entire workforce' },
  { icon: Building2, title: 'Departments', desc: 'Structure teams with departments and managers' },
  { icon: Calendar, title: 'Attendance', desc: 'Track daily presence, WFH, leaves, and overtime' },
  { icon: FileText, title: 'Leave Management', desc: 'Employees apply, managers approve in one click' },
  { icon: Wallet, title: 'Payroll', desc: 'Monthly payroll runs with auto-calculated deductions' },
  { icon: Receipt, title: 'Salary Slips', desc: 'Professional slips — download, email, or print' },
];

const BENEFITS = [
  '14-day free trial — no credit card required',
  'Unlimited employees on all plans',
  'Indian payroll compliance (PF, ESI, PT, TDS)',
  'Attendance-based automatic salary calculation',
  'Salary slips in PDF with company branding',
  'Multi-user with role-based access',
];

export default function HRMSLanding() {
  return (
    <HRMSAuthLayout>
      {/* Hero */}
      <section className="bg-background pt-16 pb-20">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-xs font-medium text-blue-700 mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="font-semibold">New:</span>
            <span>14-day free trial</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-theme-text leading-[1.05] mb-6">
            Modern HR for your entire{' '}
            <span className="bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent">
              workforce
            </span>
          </h1>

          <p className="text-lg md:text-xl text-theme-muted leading-relaxed max-w-2xl mx-auto mb-10">
            Manage employees, attendance, leaves, payroll, and salary slips — all in one
            beautiful HRMS. Built for growing teams.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/apps/hrms/register"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-blue-500 hover:bg-blue-600 text-white text-[15px] font-semibold rounded-full transition-all shadow-lg shadow-blue-500/20"
            >
              Start 14-Day Free Trial
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/apps/hrms/login"
              className="inline-flex items-center gap-2 px-7 py-3.5 text-theme-text hover:text-blue-600 text-[15px] font-semibold transition"
            >
              I have an account
            </Link>
          </div>

          <p className="mt-8 text-sm text-theme-muted">
            No credit card required · Cancel anytime · Setup in 60 seconds
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="bg-background-alt py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-theme-text mb-3">
              Everything your HR team needs
            </h2>
            <p className="text-theme-muted max-w-2xl mx-auto">
              Stop juggling spreadsheets. Run your entire HR operation from one dashboard.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-background rounded-2xl border border-theme-border p-6 hover:shadow-md transition"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="text-base font-bold text-theme-text mb-1">{f.title}</h3>
                  <p className="text-sm text-theme-muted">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits + CTA */}
      <section className="bg-background py-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-theme-text mb-3">
              Why teams choose AscentIQ HRMS
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-14">
            {BENEFITS.map((b) => (
              <div key={b} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-theme-text">{b}</span>
              </div>
            ))}
          </div>

          {/* CTA Card */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-3xl p-8 md:p-12 text-white text-center">
            <h3 className="text-2xl md:text-3xl font-bold mb-3">Ready to modernize HR?</h3>
            <p className="text-blue-100 mb-8 max-w-lg mx-auto">
              Start your 14-day free trial. No credit card. Get your first employee added in under 60 seconds.
            </p>
            <Link
              to="/apps/hrms/register"
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-blue-600 font-semibold rounded-full hover:bg-blue-50 transition"
            >
              Start Free Trial
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </HRMSAuthLayout>
  );
}
