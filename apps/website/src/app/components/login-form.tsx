import { Button } from '@workspace/ui/components/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { Field, FieldError, FieldGroup, FieldLabel } from '@workspace/ui/components/field';
import { Input } from '@workspace/ui/components/input';
import { cn } from '@workspace/ui/lib/utils';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useActionState, useEffect } from 'react';
import { loginClientAction, initialLoginState } from '@/app/actions/auth';
import { useUserContext } from './user-provider';

export function LoginForm({ className, ...props }: React.ComponentProps<'div'>) {
  const router = useRouter();
  const { setUser } = useUserContext();
  const [state, action, pending] = useActionState(loginClientAction, initialLoginState, '/auth/login');

  useEffect(() => {
    if (state.response?.ok) {
      if (state.data?.data) {
        setUser(state.data?.data);
      }
      router.push('/');
      router.refresh();
    }
  }, [router, state.response, setUser, state.data]);

  const emailError = state.error?.errors?.email;
  const passwordError = state.error?.errors?.password;
  const rootError = state.error && 'message' in state.error ? state.error.message : undefined;

  return (
    <div className={cn('flex flex-col gap-6', className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Login to Support Ticket Portal</CardTitle>
          <CardDescription>Enter your credentials below to login to your account</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={action}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor='email'>Email</FieldLabel>
                <Input id='email' type='email' name='email' placeholder='m@example.com' autoFocus autoComplete='off' />
                {emailError && <FieldError errors={[{ message: emailError }]} />}
              </Field>
              <Field>
                <div className='flex items-center'>
                  <FieldLabel htmlFor='password'>Password</FieldLabel>
                </div>
                <Input
                  id='password'
                  type='password'
                  name='password'
                  placeholder='Your password'
                  autoComplete='current-password'
                />
                {passwordError && <FieldError errors={[{ message: passwordError }]} />}
              </Field>
              {rootError && (
                <Field>
                  <FieldError errors={[{ message: rootError }]} />
                </Field>
              )}
              <Field>
                <Button type='submit' disabled={pending}>
                  {pending && <Loader2 className='animate-spin' />}
                  Sign in
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
