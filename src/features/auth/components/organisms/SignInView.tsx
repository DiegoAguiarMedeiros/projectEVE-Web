import { useState, useCallback } from "react";

import Box from "@mui/material/Box";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import InputAdornment from "@mui/material/InputAdornment";
import type { AxiosError } from "axios";

import { useRouter } from "src/routes/hooks";

import { Iconify } from "src/shared/ui/atoms/iconify";
import { useLogin } from "src/features/auth/api/useLogin";
import { Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import { usePaths } from "src/hooks/usePaths";
// ----------------------------------------------------------------------

export function SignInView() {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const paths = usePaths();

  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorEmail, setErrorEmail] = useState<string | null>(null);
  const [errorPassword, setErrorPassword] = useState<string | null>(null);

  const { mutate: login, isPending } = useLogin(() => {
    router.push(paths.home);
  });

  const validateEmail = useCallback(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      setErrorEmail(t('auth.validation.email_required'));
      return false;
    }
    if (!emailRegex.test(email.trim())) {
      setErrorEmail(t('auth.validation.email_invalid'));
      return false;
    }
    setErrorEmail(null);
    return true;
  }, [email, t]);

  const validatePassword = useCallback(() => {
    if (!password.trim()) {
      setErrorPassword(t('auth.validation.password_required'));
      return false;
    }
    if (password.length < 8) {
      setErrorPassword(t('auth.validation.password_min_length'));
      return false;
    }
    setErrorPassword(null);
    return true;
  }, [password, t]);

  const handleSubmit = useCallback(() => {
    const isEmailValid = validateEmail();
    const isPasswordValid = validatePassword();
    if (!isEmailValid || !isPasswordValid) {
      return;
    }

    login(
      {
        email: email.trim(),
        password,
        locale: i18n.language,
      },
      {
        onError: (err) => {
          const axiosError = err as AxiosError<{ message: string }>;
          const message = axiosError?.response?.data?.message ?? 'auth.login_error';

          if (message === 'auth.errors.email_not_verified') {
            router.push(`${paths.verifyEmail}?pending=true`);
            return;
          }

          if (message.toLowerCase().includes('password')) {
            setErrorPassword(
              message === 'Password doesnt meet criteria [8 chars min].'
                ? t('auth.validation.password_min_length')
                : t(message)
            );
            return;
          }

          if (message === 'Email address not valid') {
            setErrorEmail(t('auth.validation.email_invalid'));
            return;
          }

          setErrorEmail(t(message));
        },
      }
    );
  }, [login, email, password, i18n.language, validateEmail, validatePassword, router, paths.verifyEmail, t]);

  const renderForm = (
    <Box
      component="form"
      onSubmit={(e: React.FormEvent) => { e.preventDefault(); handleSubmit(); }}
      display="flex"
      flexDirection="column"
      alignItems="flex-end"
    >
      <TextField
        fullWidth
        name="email"
        label={t('auth.email')}
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (errorEmail) setErrorEmail(null);
        }}
        sx={{ mb: 3 }}
        error={!!errorEmail}
        helperText={errorEmail ?? ""}
      />

      <TextField
        fullWidth
        name="password"
        label={t('auth.password')}
        value={password}
        onChange={(e) => {
          setPassword(e.target.value);
          if (errorPassword) setErrorPassword(null);
        }}
        type={showPassword ? "text" : "password"}
        error={!!errorPassword}
        helperText={errorPassword ?? ""}
        slotProps={{
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                  <Iconify icon={showPassword ? "solar:eye-bold" : "solar:eye-closed-bold"} />
                </IconButton>
              </InputAdornment>
            ),
          }
        }}
        sx={{ mb: 3 }}
      />

      <Link
        component="button"
        type="button"
        variant="body2"
        color="inherit"
        onClick={() => router.push(paths.forgotPassword)}
        sx={{ mb: 1.5 }}
      >
        {t('auth.forgot_password')}
      </Link>

      <Button
        fullWidth
        size="large"
        type="submit"
        color="primary"
        variant="contained"
        loading={isPending}
      >
        {t('auth.sign_in')}
      </Button>

      <Typography variant="body2" color="text.secondary" sx={{ my: 3, textAlign: 'center', alignSelf: 'center' }}>
        {t('auth.no_account')}
        <Link variant="subtitle2" href={paths.registration} sx={{ ml: 0.5 }}>
          {t('auth.get_started')}
        </Link>
      </Typography>
    </Box>
  );

  return (
    <>
      <Box gap={1.5} display="flex" flexDirection="column" alignItems="center" sx={{ mb: 5 }}>
        <Typography variant="h5">{t('auth.sign_in_title')}</Typography>
      </Box>

      {renderForm}

    </>
  );
}
