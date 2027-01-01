import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { AlertCircle } from "lucide-react";
import { BrandLogo } from "../../components/BrandLogo";
import { useAuth } from "../../portal/auth";
import { Button } from "../../portal/Button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../../components/ui/card";

export function PortalLogin() {
  const { user, login, verifyCode } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [awaitingCode, setAwaitingCode] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (user) {
    const from = (location.state as { from?: string } | null)?.from ?? "/portal/dashboard";
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error ?? "Unable to sign in.");
    } else if (result.codeRequired) {
      setPassword("");
      setCode("");
      setAwaitingCode(true);
    }
  };

  const handleCodeSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await verifyCode(code);
    setSubmitting(false);
    if (!result.ok) setError(result.error ?? "Unable to verify the code.");
  };

  return (
    <div className="min-h-screen bg-[#f4f4ed] flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <Link to="/" className="mb-4" aria-label="PAM Builders home">
            <BrandLogo className="w-48 p-3" />
          </Link>
          <h1 className="text-gray-950 text-xl font-semibold">PAM Builders Portal</h1>
          <p className="text-gray-600 text-sm">Construction Project Tracking & Progress Monitoring</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{awaitingCode ? "Check your email" : "Sign in"}</CardTitle>
            <CardDescription>{awaitingCode ? `Enter the six-digit code sent to ${email}. It expires in 10 minutes.` : "Internal use only — PAM Builders staff and engineers."}</CardDescription>
          </CardHeader>
          <CardContent>
            {import.meta.env.MODE === 'demo' && (
              <div className="mb-4 rounded-md bg-amber-50 p-3 text-sm text-amber-950">
                <p className="font-semibold">Demo mode — no database needed</p>
                <p className="mt-1">Sample data and changes reset when you reload. Use demo details only.</p>
                <p className="mt-2">Admin: admin@pambuilders.com / admin123</p>
                <p>Project Manager: pm@pambuilders.com / pm123</p>
                <p>Site Staff: site@pambuilders.com / site123</p>
              </div>
            )}
            <form onSubmit={awaitingCode ? handleCodeSubmit : handleSubmit} className="space-y-4">
              {error && (
                <div role="alert" className="flex items-start gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              {!awaitingCode ? <><div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div></> : <div className="space-y-1.5">
                <Label htmlFor="login-code">Email code</Label>
                <Input
                  id="login-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  required
                  autoFocus
                />
              </div>}
              <Button type="submit" className="w-full bg-amber-300 text-gray-950 hover:bg-amber-200" disabled={submitting}>
                {submitting ? (awaitingCode ? "Verifying…" : "Sending code…") : (awaitingCode ? "Verify and sign in" : "Continue")}
              </Button>
              {awaitingCode && <Button type="button" variant="outline" className="w-full" disabled={submitting} onClick={() => { setAwaitingCode(false); setCode(""); setError(null); }}>
                Back to sign in
              </Button>}
            </form>


          </CardContent>
        </Card>
        <Button asChild variant="outline" className="mt-6 w-full border-orange-500 bg-orange-500/10 text-amber-900 hover:bg-orange-500/20 hover:text-amber-950"><Link to="/">Back to PAM Builders website</Link></Button>
      </div>
    </div>
  );
}
