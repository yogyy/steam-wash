import { useRef, useState } from "react";
import {
  createFileRoute,
  Link,
  redirect,
  useNavigate,
} from "@tanstack/react-router";
import { useForm } from "@tanstack/react-form";
import { Cause, Exit, Schema, SchemaIssue } from "effect";
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";
import {
  TurnstileWidget,
  type TurnstileWidgetHandle,
} from "@/components/turnstile-widget";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { usePageMeta } from "@/hooks/use-page-meta";
import { authClient } from "@/lib/auth-client";
import { getAdminUser, invalidateAdminUser } from "@/lib/auth-guard";
import { firstFormError, shouldShowFieldError } from "@/lib/form";

export const Route = createFileRoute("/internal/login")({
  beforeLoad: async () => {
    if (await getAdminUser()) {
      throw redirect({ to: "/internal/activity", replace: true });
    }
  },
  component: RouteComponent,
});

const LoginInputSchema = Schema.Struct({
  email: Schema.Trim.check(
    Schema.makeFilter<string>((value) => {
      if (!value) return "Email wajib diisi.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return "Format email belum benar.";
      }
      return undefined;
    }),
  ),
  password: Schema.String.check(
    Schema.makeFilter<string>((value) =>
      value.length > 0 ? undefined : "Password wajib diisi.",
    ),
  ),
});

interface LoginFormValues {
  email: string;
  password: string;
}

type LoginInput = typeof LoginInputSchema.Type;
type FieldErrors = Partial<Record<keyof LoginFormValues, string>>;

const formatIssue = SchemaIssue.makeFormatterDefault();

const collectFieldErrors = (
  issue: SchemaIssue.Issue,
  path: ReadonlyArray<PropertyKey> = [],
  errors: FieldErrors = {},
): FieldErrors => {
  if (issue._tag === "Pointer") {
    return collectFieldErrors(issue.issue, [...path, ...issue.path], errors);
  }

  if (issue._tag === "Composite") {
    for (const child of issue.issues) {
      collectFieldErrors(child, path, errors);
    }
    return errors;
  }

  const field = path[0];
  if (field === "email" || field === "password") {
    errors[field] ??= formatIssue(issue);
  }
  return errors;
};

type LoginValidation =
  | { readonly ok: true; readonly value: LoginInput }
  | { readonly ok: false; readonly errors: FieldErrors };

const validateLoginInput = (input: LoginFormValues): LoginValidation => {
  const exit = Schema.decodeUnknownExit(LoginInputSchema, {
    errors: "all",
  })(input);

  if (Exit.isSuccess(exit)) {
    return { ok: true, value: exit.value };
  }

  const error = Cause.findErrorOption(exit.cause);
  return {
    ok: false,
    errors: error._tag === "Some" ? collectFieldErrors(error.value.issue) : {},
  };
};

/**
 * Run the Effect schema for one field only, using a value that is guaranteed
 * to pass the other field's rule. The same schema then feeds both the field
 * validators and the submit payload.
 */
const validateLoginField =
  (field: keyof LoginFormValues) =>
  ({ value }: { value: string }) => {
    const validation = validateLoginInput({
      email: field === "email" ? value : "field@cek.local",
      password: field === "password" ? value : "placeholder",
    });
    return validation.ok ? undefined : validation.errors[field];
  };

const validateEmail = validateLoginField("email");
const validatePassword = validateLoginField("password");

const getLoginErrorMessage = (error: {
  status?: number;
  message?: string;
  code?: string;
}) => {
  if (error.status === 401) {
    return "Email atau password salah.";
  }
  if (error.status === 400) {
    return "Data login tidak valid. Periksa kembali email dan password.";
  }
  if (error.status === 403) {
    if (
      error.code === "TURNSTILE_VERIFICATION_FAILED" ||
      error.message?.includes("Security verification")
    ) {
      return "Verifikasi keamanan gagal. Muat ulang halaman lalu coba lagi.";
    }
    return "Akun ini belum bisa dipakai untuk masuk.";
  }
  if (error.status === 429) {
    return "Terlalu banyak percobaan masuk. Coba lagi beberapa saat.";
  }
  if (!error.status) {
    return "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";
  }
  return error.message ? error.message : "Gagal masuk. Coba lagi.";
};

function RouteComponent() {
  usePageMeta({
    title: "Masuk Admin | Binar-Binar Steam",
    noIndex: true,
  });

  const navigate = useNavigate();
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);

  const [showPassword, setShowPassword] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    } satisfies LoginFormValues,
    onSubmit: async ({ value }) => {
      setSubmitError(null);

      if (!turnstileToken) {
        throw new Error("Selesaikan verifikasi keamanan terlebih dahulu.");
      }

      // Turnstile tokens are single-use, so only request a fresh one when the
      // attempt fails and the user can retry. Resetting on success makes the
      // widget visibly reload while the page is navigating away.
      const resetTurnstile = () => {
        turnstileRef.current?.reset();
      };

      let result: Awaited<ReturnType<typeof authClient.signIn.email>>;
      try {
        result = await authClient.signIn.email(
          {
            email: value.email.trim(),
            password: value.password,
          },
          {
            headers: {
              "x-captcha-response": turnstileToken,
            },
          },
        );
      } catch {
        resetTurnstile();
        throw new Error(
          "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.",
        );
      }

      if (result.error) {
        resetTurnstile();
        throw new Error(getLoginErrorMessage(result.error));
      }

      invalidateAdminUser();
      if (!(await getAdminUser())) {
        resetTurnstile();
        throw new Error(
          "Akun ini bukan admin. Gunakan akun admin untuk melanjutkan.",
        );
      }

      await navigate({ to: "/internal/activity", replace: true });
    },
    onSubmitInvalid: ({ formApi }) => {
      setSubmitError(null);
      if ((formApi.getFieldMeta("email")?.errors.length ?? 0) > 0) {
        emailRef.current?.focus();
        return;
      }
      if ((formApi.getFieldMeta("password")?.errors.length ?? 0) > 0) {
        passwordRef.current?.focus();
      }
    },
  });

  const handleSubmit = () => {
    setSubmitError(null);
    form.handleSubmit().catch((error: unknown) => {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Gagal masuk. Periksa koneksi lalu coba lagi.",
      );
    });
  };

  return (
    <main className="grid min-h-svh bg-background lg:grid-cols-[0.92fr_1.08fr]">
      <aside className="relative hidden overflow-hidden bg-primary px-12 py-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -bottom-52 size-[34rem] rounded-full border border-primary-foreground/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -bottom-36 size-[24rem] rounded-full border border-primary-foreground/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 -bottom-20 size-[14rem] rounded-full border border-primary-foreground/25"
        />

        <Link
          to="/"
          aria-label="Binar-Binar, beranda"
          className="relative inline-flex w-fit items-center font-display text-2xl font-bold tracking-[-0.07em] text-primary-foreground no-underline"
        >
          binar<span className="text-primary-foreground/55">·</span>binar
        </Link>

        <div className="relative max-w-md">
          <p className="font-display text-5xl leading-[1.02] font-semibold tracking-[-0.06em] xl:text-6xl">
            Meja kerja admin.
          </p>
          <p className="mt-4 max-w-sm text-base leading-7 text-primary-foreground/80">
            Catat transaksi harian dan jaga buku aktivitas steam wash tetap
            rapi.
          </p>
        </div>

        <p className="relative text-sm text-primary-foreground/80">
          Sukamantri, Pasar Kemis
        </p>
      </aside>

      <section className="flex flex-col px-5 py-7 sm:px-10 lg:px-14 xl:px-20">
        <div className="flex items-center justify-between gap-4 lg:hidden">
          <Link
            to="/"
            aria-label="Binar-Binar, beranda"
            className="inline-flex items-center gap-2.5 text-foreground no-underline"
          >
            <img
              src="/logo.svg"
              alt=""
              width={40}
              height={40}
              className="size-10 shrink-0"
              aria-hidden="true"
            />
            <span className="font-display text-xl font-bold tracking-[-0.07em]">
              binar<span className="px-px text-primary">·</span>binar
            </span>
          </Link>
          <Badge variant="outline">Internal</Badge>
        </div>

        <div className="flex flex-1 flex-col justify-center py-10 lg:py-12">
          <div className="mx-auto w-full max-w-sm">
            <h1 className="font-display text-3xl font-bold tracking-[-0.05em] sm:text-4xl">
              Masuk sebagai admin
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Gunakan email dan password akun admin Binar-Binar.
            </p>

            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                event.stopPropagation();
                handleSubmit();
              }}
              className="mt-8 flex flex-col gap-5"
            >
              <form.Field
                name="email"
                validators={{
                  onChange: validateEmail,
                  onBlur: validateEmail,
                }}
              >
                {(field) => {
                  const error = shouldShowFieldError(
                    field.state.meta.isBlurred,
                    field.form.state.submissionAttempts,
                  )
                    ? firstFormError(field.state.meta.errors)
                    : undefined;

                  return (
                    <div className="grid gap-2">
                      <label
                        htmlFor="email"
                        className="text-sm font-semibold text-foreground"
                      >
                        Email
                      </label>
                      <Input
                        ref={emailRef}
                        id="email"
                        name={field.name}
                        type="email"
                        autoComplete="email"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="nama@email.com"
                        value={field.state.value}
                        onChange={(event) => {
                          field.handleChange(event.target.value);
                          setSubmitError(null);
                        }}
                        onBlur={field.handleBlur}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? "email-error" : undefined}
                        className="h-10 bg-background"
                      />
                      {error && (
                        <p
                          id="email-error"
                          role="alert"
                          className="text-sm text-destructive"
                        >
                          {error}
                        </p>
                      )}
                    </div>
                  );
                }}
              </form.Field>

              <form.Field
                name="password"
                validators={{
                  onChange: validatePassword,
                  onBlur: validatePassword,
                }}
              >
                {(field) => {
                  const error = shouldShowFieldError(
                    field.state.meta.isBlurred,
                    field.form.state.submissionAttempts,
                  )
                    ? firstFormError(field.state.meta.errors)
                    : undefined;

                  return (
                    <div className="grid gap-2">
                      <label
                        htmlFor="password"
                        className="text-sm font-semibold text-foreground"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <Input
                          ref={passwordRef}
                          id="password"
                          name={field.name}
                          type={showPassword ? "text" : "password"}
                          autoComplete="current-password"
                          placeholder="Masukkan password"
                          value={field.state.value}
                          onChange={(event) => {
                            field.handleChange(event.target.value);
                            setSubmitError(null);
                          }}
                          onBlur={field.handleBlur}
                          aria-invalid={Boolean(error)}
                          aria-describedby={
                            error ? "password-error" : undefined
                          }
                          className="h-10 bg-background pr-11"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((visible) => !visible)}
                          aria-label={
                            showPassword
                              ? "Sembunyikan password"
                              : "Tampilkan password"
                          }
                          aria-pressed={showPassword}
                          className="absolute inset-y-1 right-1 inline-flex w-8 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                        >
                          {showPassword ? (
                            <EyeOff size={16} aria-hidden="true" />
                          ) : (
                            <Eye size={16} aria-hidden="true" />
                          )}
                        </button>
                      </div>
                      {error && (
                        <p
                          id="password-error"
                          role="alert"
                          className="text-sm text-destructive"
                        >
                          {error}
                        </p>
                      )}
                    </div>
                  );
                }}
              </form.Field>

              <div className="grid gap-2">
                <span className="text-sm font-semibold text-foreground">
                  Verifikasi keamanan
                </span>
                <TurnstileWidget
                  ref={turnstileRef}
                  onTokenChange={setTurnstileToken}
                />
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                >
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <p>{submitError}</p>
                </div>
              )}

              <form.Subscribe selector={(state) => state.isSubmitting}>
                {(isSubmitting) => (
                  <Button
                    type="submit"
                    size="lg"
                    disabled={isSubmitting}
                    className="mt-1 h-10 w-full font-semibold"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          size={16}
                          className="animate-spin"
                          aria-hidden="true"
                        />
                        Masuk…
                      </>
                    ) : (
                      "Masuk"
                    )}
                  </Button>
                )}
              </form.Subscribe>
            </form>

            <Link
              to="/"
              className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground no-underline transition-colors hover:text-foreground"
            >
              <ArrowLeft size={15} aria-hidden="true" />
              Kembali ke beranda
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
