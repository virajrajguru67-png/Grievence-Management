import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, Scale, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';

export default function Auth() {
  const navigate = useNavigate();
  const [isSignIn, setIsSignIn] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showResendEmail, setShowResendEmail] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);
  const { signIn, signUp, resendVerificationEmail, user, isLoading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      navigate('/', { replace: true });
    }
  }, [user, authLoading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!isSignIn && !fullName.trim()) {
      toast.error('Please enter your full name');
      return;
    }

    setIsLoading(true);

    try {
      if (isSignIn) {
        const { error } = await signIn(email, password);
        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            toast.error('Invalid email or password');
          } else if (error.message.includes('verify your email') || error.message.includes('Email not confirmed')) {
            toast.error('Email not verified', {
              description: 'Please verify your email before signing in.',
              duration: 10000,
            });
            setShowResendEmail(true);
          } else {
            toast.error('Sign in failed', { description: error.message });
          }
        } else {
          toast.success('Signed in successfully');
        }
      } else {
        const { error, data } = await signUp(email, password, fullName);
        if (error) {
          if (error.message.includes('already registered') || error.message.includes('already exists')) {
            toast.error('Email already registered', {
              description: 'This email is already in use. Please sign in instead.'
            });
            setIsSignIn(true);
          } else {
            toast.error('Sign up failed', { description: error.message });
          }
        } else {
          if (data?.user) {
            toast.success('Account created and signed in!');
          } else {
            toast.success('Account created!');
          }
        }
      }
    } catch (error: any) {
      toast.error('An error occurred', { description: error.message });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!email) {
      toast.error('Please enter your email address');
      return;
    }

    setResendingEmail(true);
    try {
      const { error } = await resendVerificationEmail(email);
      if (error) {
        toast.error('Failed to resend email', { description: error.message });
      } else {
        toast.success('Verification email sent!', {
          description: 'Please check your inbox (including spam folder).',
        });
      }
    } catch (error: any) {
      toast.error('An error occurred', { description: error.message });
    } finally {
      setResendingEmail(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/10 rounded-full blur-3xl pointer-events-none" />

      <Card className="w-full max-w-md border-border/50 shadow-xl backdrop-blur-sm bg-card/95 relative z-10 animate-fade-in">
        <CardHeader className="space-y-3 pb-6 text-center">
          <div className="flex justify-center mb-2">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Scale className="h-8 w-8 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight">
            {isSignIn ? 'Welcome back' : 'Create an account'}
          </CardTitle>
          <CardDescription className="text-base">
            {isSignIn
              ? 'Enter your credentials to access your account'
              : 'Enter your details to get started'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {!isSignIn && (
              <div className="space-y-2 text-left">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={isLoading}
                  className="bg-background/50"
                  required
                />
              </div>
            )}
            <div className="space-y-2 text-left">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="bg-background/50"
                required
              />
            </div>
            <div className="space-y-2 text-left">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="bg-background/50"
                required
              />
            </div>
            <Button type="submit" className="w-full h-11 text-base shadow-md mt-4" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSignIn ? 'Sign In' : 'Sign Up'}
              {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>

          {showResendEmail && (
            <div className="mt-4">
              <Button
                type="button"
                variant="outline"
                className="w-full h-11"
                onClick={handleResendEmail}
                disabled={resendingEmail}
              >
                {resendingEmail && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Resend Verification Email
              </Button>
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-4 border-t border-border/50 pt-6">
          <div className="text-center text-sm text-muted-foreground">
            {isSignIn ? "Don't have an account?" : "Already have an account?"}{' '}
            <button
              type="button"
              onClick={() => {
                setIsSignIn(!isSignIn);
                setShowResendEmail(false);
                setPassword('');
                if (isSignIn) setFullName('');
              }}
              className="font-medium text-primary hover:underline underline-offset-4 focus:outline-none"
            >
              {isSignIn ? 'Sign up' : 'Sign in'}
            </button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}

