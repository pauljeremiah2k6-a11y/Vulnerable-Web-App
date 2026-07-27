import { Link, useLocation } from 'wouter';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Shield, AlertTriangle } from 'lucide-react';
import { useRegister, getGetMeQueryKey } from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';

const schema = z.object({
  username: z.string().min(3, 'Must be at least 3 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(4, 'Must be at least 4 characters'),
  bio: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const registerMutation = useRegister();

  const form = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { username: '', email: '', password: '', bio: '' },
  });

  const onSubmit = (data: FormData) => {
    setError(null);
    registerMutation.mutate(
      { data: { username: data.username, email: data.email, password: data.password, bio: data.bio } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          setLocation('/dashboard');
        },
        onError: () => {
          setError('Registration failed. Username or email may already exist.');
        },
      }
    );
  };

  return (
    <div className="min-h-[100dvh] bg-background grid-bg flex flex-col">
      <div className="warning-stripe border-b border-amber-500/40 bg-amber-950/30 px-4 py-2">
        <div className="max-w-md mx-auto flex items-center gap-2">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
          <p className="text-xs text-amber-300">
            FOR SECURITY TRAINING ONLY — Never expose to the internet
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 rounded border border-primary/30 bg-primary/10 flex items-center justify-center">
              <Shield className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="text-base font-bold tracking-widest text-primary" style={{ fontFamily: 'Space Mono, monospace' }}>
                VULNLAB
              </div>
              <div className="text-[10px] text-muted-foreground" style={{ fontFamily: 'Space Mono, monospace' }}>
                New Account Registration
              </div>
            </div>
          </div>

          <div className="border border-border rounded bg-card p-6">
            <div className="mb-5">
              <h1 className="text-base font-semibold text-foreground">Create Account</h1>
              <p className="text-xs text-muted-foreground mt-1">Register to access the training environment</p>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="username"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-muted-foreground tracking-wider uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                          Username
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder="username"
                            className="bg-background border-input text-sm"
                            style={{ fontFamily: 'Space Mono, monospace' }}
                            data-testid="input-username"
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs text-muted-foreground tracking-wider uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                          Email
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="email"
                            placeholder="user@lab.local"
                            className="bg-background border-input text-sm"
                            style={{ fontFamily: 'Space Mono, monospace' }}
                            data-testid="input-email"
                          />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground tracking-wider uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                        Password
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="password"
                          placeholder="choose a password"
                          className="bg-background border-input text-sm"
                          style={{ fontFamily: 'Space Mono, monospace' }}
                          data-testid="input-password"
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs text-muted-foreground tracking-wider uppercase" style={{ fontFamily: 'Space Mono, monospace' }}>
                        Bio <span className="normal-case tracking-normal">(optional)</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder="Short bio..."
                          className="bg-background border-input text-sm resize-none"
                          rows={2}
                          data-testid="input-bio"
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                {error && (
                  <div className="px-3 py-2 rounded border border-destructive/30 bg-destructive/10">
                    <span className="text-xs text-destructive" style={{ fontFamily: 'Space Mono, monospace' }} data-testid="text-error">
                      {error}
                    </span>
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={registerMutation.isPending}
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 text-sm"
                  data-testid="button-submit-register"
                >
                  {registerMutation.isPending ? 'Creating Account...' : 'Create Account'}
                </Button>
              </form>
            </Form>

            <div className="mt-4 pt-4 border-t border-border text-center">
              <span className="text-xs text-muted-foreground">Already registered? </span>
              <Link
                href="/login"
                className="text-xs text-primary hover:underline"
                data-testid="link-login"
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
