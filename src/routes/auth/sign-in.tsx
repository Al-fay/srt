import FormAktivasi from "@/components/form-aktivasi";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { usePageTitle } from "@/lib/use-page-title";
import { aktivasiUser, signInService } from "@/services/auth.service";
import { useForm } from "@tanstack/react-form";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/sign-in")({
  component: RouteComponent,
});

const animationCss = `
@keyframes sisdur-fade-up {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes sisdur-pop {
  0%   { opacity: 0; transform: scale(0.6) rotate(-8deg); }
  70%  { opacity: 1; transform: scale(1.08) rotate(2deg); }
  100% { opacity: 1; transform: scale(1) rotate(0); }
}
@keyframes sisdur-float {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-16px); }
}
@keyframes sisdur-float-alt {
  0%, 100% { transform: translate(0, 0); }
  50%      { transform: translate(14px, -12px); }
}
@keyframes sisdur-gradient-pan {
  0%, 100% { transform: translateX(0) scale(1.1); }
  50%      { transform: translateX(-4%) scale(1.1); }
}
.sisdur-fade-up   { animation: sisdur-fade-up 650ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.sisdur-pop       { animation: sisdur-pop 700ms 150ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.sisdur-float     { animation: sisdur-float 7s ease-in-out infinite; }
.sisdur-float-alt { animation: sisdur-float-alt 9s ease-in-out infinite; }
.sisdur-pan       { animation: sisdur-gradient-pan 14s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .sisdur-fade-up, .sisdur-pop, .sisdur-float,
  .sisdur-float-alt, .sisdur-pan { animation: none !important; }
}
`;

const inputClass =
  "bg-white shadow-sm transition-shadow focus-visible:border-emerald-500 focus-visible:ring-emerald-500/30 dark:bg-input/30";

function RouteComponent() {
  usePageTitle("Login");
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showAktivasi, setShowAktivasi] = useState(false);
  const [aktivasiData, setAktivasiData] = useState<any>(null);

  const form = useForm({
    defaultValues: {
      xpass_id: "",
      xpass_wd: "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const result = await signInService(value);

        if (result.data?.user?.kode === "NA") {
          setAktivasiData(result.data.user);
          setShowAktivasi(true);
          form.reset();
          return;
        }

        toast.success("Selamat Anda berhasil login");
        navigate({ to: "/" });
      } catch (error: any) {
        toast.error(error?.message ?? "Terjadi kesalahan");

        const details = error.response?.error?.details ?? [];

        details.forEach((item: any) => {
          formApi.setFieldMeta(item.field, (prev) => ({
            ...prev,
            errorMap: {
              ...prev.errorMap,
              onSubmit: item.message,
            },
          }));
        });
      }
    },
  });

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-500 dark:from-emerald-950 dark:via-emerald-900 dark:to-emerald-700"
      style={{ backgroundColor: "#047857" }}
    >
      <style>{animationCss}</style>

      <div
        aria-hidden="true"
        className="sisdur-pan pointer-events-none absolute left-0 top-0 h-full w-full opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 20%, rgba(255,255,255,0.18), transparent 40%), radial-gradient(circle at 80% 80%, rgba(110,231,183,0.25), transparent 45%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 h-full w-full opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        aria-hidden="true"
        className="sisdur-float-alt pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="sisdur-float pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-green-300/10"
      />

      <div className="relative m-5 w-full max-w-sm">
        <div className="sisdur-fade-up">
          <Card className="overflow-hidden border-0 shadow-2xl">
            <div
              aria-hidden="true"
              className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-green-400 to-teal-500"
            />

            <CardHeader className="flex flex-col items-center space-y-1 pt-6 text-center">
              <div className="sisdur-pop">
                <div className="sisdur-float mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-50 shadow-lg ring-4 ring-emerald-100 dark:bg-emerald-900 dark:ring-emerald-800">
                  <svg
                    width={56}
                    height={56}
                    viewBox="0 -10.5 111 111"
                    aria-hidden="true"
                  >
                    <g transform="translate(-49.03 -69.142)">
                      <path
                        d="M49.03,114.142a45,45,0,1,1,45,45A45,45,0,0,1,49.03,114.142Z"
                        fill="#f9d015"
                      />
                      <path
                        d="M108.01,80.372v5.72h-5.72l2.83-2.83Z"
                        fill="#59d999"
                      />
                      <path
                        d="M160.03,110.172v36.97a3,3,0,0,1-3,3h-74a3,3,0,0,1-2.839-2.031,2.8,2.8,0,0,1-.161-.949v-36.99a3,3,0,0,1,1.12-2.341l10.91-8.72V89.081a3.018,3.018,0,0,1,.87-2.119l15.96-15.941a3.018,3.018,0,0,1,2.12-.879H145a3,3,0,0,1,3,3v26.31l10.859,8.339A3.005,3.005,0,0,1,160.03,110.172Zm-6,31.5V115.311l-19.37,10.97ZM148,111.831l3.619-2.04L148,107.012ZM91.79,144.151h55.72L120.01,122.3ZM142,115.231v-39.1H114.01V89.081a3,3,0,0,1-3,3H98.06V115.5l11.921,6.979,8.21-6.359a3,3,0,0,1,3.709.02l7.7,6.12ZM108.01,86.092v-5.72l-2.89,2.89-2.83,2.83ZM86.03,141.031l18.84-14.59L86.03,115.4Zm6.03-29.05v-5.19l-3.75,3Z"
                        fill="#293a56"
                      />
                    </g>
                  </svg>
                </div>
              </div>

              <CardTitle
                className="sisdur-fade-up pt-2 text-2xl font-bold tracking-wide text-emerald-800 dark:text-emerald-300"
                style={{ animationDelay: "250ms" }}
              >
                SISDUR
              </CardTitle>
              <CardDescription
                className="sisdur-fade-up text-base"
                style={{ animationDelay: "320ms" }}
              >
                Sistem Dokumen Persuratan
              </CardDescription>
            </CardHeader>

            <form
              id="login-form"
              onSubmit={(e) => {
                e.preventDefault();
                form.handleSubmit();
              }}
            >
              <CardContent
                className="sisdur-fade-up space-y-4"
                style={{ animationDelay: "400ms" }}
              >
                <form.Field name="xpass_id">
                  {(field) => (
                    <div className="grid gap-2">
                      <Label htmlFor={field.name}>Email</Label>
                      <Input
                        id={field.name}
                        type="email"
                        placeholder="johndoe@mail.sy"
                        className={inputClass}
                        maxLength={50}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        onDragStart={(e) => e.preventDefault()}
                        autoComplete="email"
                        required
                        autoFocus
                      />
                      <FieldError>
                        {field.state.meta.errorMap.onSubmit}
                      </FieldError>
                    </div>
                  )}
                </form.Field>

                <form.Field name="xpass_wd">
                  {(field) => (
                    <div className="grid gap-2">
                      <Label htmlFor={field.name}>Password</Label>

                      <div className="relative">
                        <Input
                          id={field.name}
                          type={showPassword ? "text" : "password"}
                          className={`${inputClass} pr-11`}
                          placeholder="Masukkan password"
                          maxLength={50}
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          onCopy={(e) => e.preventDefault()}
                          onCut={(e) => e.preventDefault()}
                          onPaste={(e) => e.preventDefault()}
                          onDragStart={(e) => e.preventDefault()}
                          autoComplete="current-password"
                          required
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-emerald-700"
                          aria-label={
                            showPassword
                              ? "Sembunyikan password"
                              : "Tampilkan password"
                          }
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>

                      <FieldError>
                        {field.state.meta.errorMap.onSubmit}
                      </FieldError>
                    </div>
                  )}
                </form.Field>
              </CardContent>

              <CardFooter
                className="sisdur-fade-up mt-5 pb-6"
                style={{ animationDelay: "480ms" }}
              >
                <form.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="group relative w-full cursor-pointer overflow-hidden bg-gradient-to-r from-emerald-600 to-green-500 text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:from-emerald-700 hover:to-green-600 hover:shadow-lg active:translate-y-0 motion-reduce:transition-none motion-reduce:hover:transform-none"
                      style={{ backgroundColor: "#059669" }}
                    >
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute left-0 top-0 h-full w-1/3 -translate-x-full transition-transform duration-700 group-hover:translate-x-[400%] motion-reduce:hidden"
                        style={{
                          background:
                            "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)",
                        }}
                      />
                      <span className="relative inline-flex items-center justify-center">
                        {isSubmitting ? (
                          <Loader className="h-5 w-5 animate-spin" />
                        ) : (
                          "Login"
                        )}
                      </span>
                    </Button>
                  )}
                </form.Subscribe>
              </CardFooter>
            </form>
          </Card>
        </div>

        <p
          className="sisdur-fade-up mt-5 text-center text-xs text-emerald-50"
          style={{ animationDelay: "600ms" }}
        >
          &copy; {new Date().getFullYear()} KSPPS Kospin JASA Syariah
        </p>
      </div>

      <div>
        {showAktivasi && (
          <FormAktivasi
            open={showAktivasi}
            initialData={{
              xpass_id: aktivasiData?.pass_id ?? "",
              xnip: aktivasiData?.nip ?? "",
              xbagian: aktivasiData?.bagian ?? "",
              xnohp: aktivasiData?.nohp ?? "",
              xpass_wd: "",
              xcpass_wd: "",
            }}
            onSubmit={async (value) => {
              await aktivasiUser(value);

              setShowAktivasi(false);
              navigate({ to: "/auth/sign-in" });
            }}
          />
        )}
      </div>
    </div>
  );
}
