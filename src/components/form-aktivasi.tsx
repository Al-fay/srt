import type { DataAktivasi } from "@/types/user";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { FieldError } from "./ui/field";
import { useForm } from "@tanstack/react-form";
import { ComboboxField } from "./form/combobox-field";
import { getDtBagianOptions } from "@/services/auth.service";
import { Button } from "./ui/button";
import { TextField } from "./form/text-field";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import {
  Eye,
  EyeOff,
  KeyRound,
  Loader,
  ShieldCheck,
  UserCheck,
} from "lucide-react";

type Props = {
  initialData?: DataAktivasi;
  onSubmit: (value: DataAktivasi) => Promise<void> | void;
  open: boolean;
};

const animationCss = `
@keyframes akt-fade-up {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes akt-float {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-12px); }
}
.akt-fade-up { animation: akt-fade-up 600ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.akt-float   { animation: akt-float 7s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .akt-fade-up, .akt-float { animation: none !important; }
}
`;

const inputClass =
  "bg-white shadow-sm transition-shadow focus-visible:border-emerald-500 focus-visible:ring-emerald-500/30 dark:bg-input/30";

const steps = [
  { icon: UserCheck, text: "Periksa data diri Anda" },
  { icon: KeyRound, text: "Buat password baru" },
  { icon: ShieldCheck, text: "Tunggu aktivasi pusat" },
];

type PasswordFieldProps = {
  field: any;
  label: string;
  placeholder: string;
  autoComplete: string;
};

function PasswordField({
  field,
  label,
  placeholder,
  autoComplete,
}: PasswordFieldProps) {
  const [show, setShow] = useState(false);

  return (
    <div className="grid gap-2">
      <Label htmlFor={field.name}>{label}</Label>

      <div className="relative">
        <Input
          id={field.name}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          className={`${inputClass} pr-11`}
          maxLength={50}
          value={field.state.value}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
          placeholder={placeholder}
        />
        <Button
          type="button"
          variant="ghost"
          onClick={() => setShow((v) => !v)}
          className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-emerald-700"
          aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
        >
          {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </Button>
      </div>

      <FieldError>{field.state.meta.errorMap.onSubmit}</FieldError>
    </div>
  );
}

export default function FormAktivasi({ initialData, onSubmit, open }: Props) {
  const form = useForm({
    defaultValues: initialData,
    onSubmit: async ({ value, formApi }) => {
      try {
        await onSubmit(value);
        toast.success("User berhasil diverifikasi");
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

  useEffect(() => {
    if (open && initialData) {
      form.reset(initialData);
    }
  }, [open, initialData]);

  return (
    <Dialog open={open}>
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
        className="max-h-[92vh] w-[calc(100%-2rem)] gap-0 overflow-hidden border-0 p-0 shadow-2xl sm:max-w-3xl [&>button]:hidden"
      >
        <style>{animationCss}</style>

        <div className="grid max-h-[92vh] md:grid-cols-5">
          <aside
            className="relative hidden flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-500 p-8 text-center text-white md:col-span-2 md:flex dark:from-emerald-950 dark:via-emerald-900 dark:to-emerald-700"
            style={{ backgroundColor: "#047857" }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
            <div
              aria-hidden="true"
              className="akt-float pointer-events-none absolute -left-16 -top-16 h-52 w-52 rounded-full bg-white/10"
            />
            <div
              aria-hidden="true"
              className="akt-float pointer-events-none absolute -bottom-20 -right-14 h-60 w-60 rounded-full bg-green-300/10"
            />

            <div className="akt-fade-up relative flex flex-col items-center">
              <div className="akt-float flex h-20 w-20 items-center justify-center rounded-2xl bg-emerald-50 shadow-lg ring-4 ring-emerald-100/60 dark:bg-emerald-900 dark:ring-emerald-800">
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

              <h2 className="mt-4 text-2xl font-bold tracking-wide">SISDUR</h2>
              <p className="text-sm text-emerald-50">
                Sistem Dokumen Persuratan
              </p>

              <ul className="mt-8 space-y-3 text-left text-sm">
                {steps.map(({ icon: Icon, text }, i) => (
                  <li
                    key={text}
                    className="akt-fade-up flex items-center gap-3"
                    style={{ animationDelay: `${250 + i * 100}ms` }}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/30">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>{text}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-10 text-xs text-emerald-50/80">
                &copy; {new Date().getFullYear()} KSPPS Kospin JASA Syariah
              </p>
            </div>
          </aside>

          <div className="flex min-h-0 flex-col bg-white md:col-span-3 dark:bg-card">
            <div
              aria-hidden="true"
              className="h-1.5 w-full shrink-0 bg-gradient-to-r from-emerald-500 via-green-400 to-teal-500"
            />

            <form
              className="flex min-h-0 flex-1 flex-col"
              onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                form.handleSubmit();
              }}
            >
              <div className="min-h-0 flex-1 overflow-y-auto p-6 sm:p-8">
                <DialogHeader className="akt-fade-up text-left">
                  <DialogTitle className="text-xl font-bold text-emerald-800 dark:text-emerald-300">
                    Aktivasi User
                  </DialogTitle>
                  <DialogDescription>
                    Silakan lengkapi data dan buat password baru untuk
                    mengaktifkan akun.
                  </DialogDescription>
                </DialogHeader>

                <div
                  className="akt-fade-up mt-6 grid gap-x-4 gap-y-4 sm:grid-cols-2"
                  style={{ animationDelay: "150ms" }}
                >
                  <div className="sm:col-span-2">
                    <form.Field name="xpass_id">
                      {(field) => (
                        <TextField
                          field={field}
                          label="Mail"
                          placeholder="jhondoe@mail.sy"
                        />
                      )}
                    </form.Field>
                  </div>

                  <form.Field name="xnip">
                    {(field) => (
                      <TextField
                        field={field}
                        label="NIP"
                        placeholder="NIP"
                        onlyNumber
                        maxLength={8}
                      />
                    )}
                  </form.Field>

                  <form.Field name="xnohp">
                    {(field) => (
                      <TextField
                        field={field}
                        label="No.HP"
                        placeholder="No.HP"
                        onlyNumber
                        maxLength={13}
                      />
                    )}
                  </form.Field>

                  <div className="sm:col-span-2">
                    <form.Field name="xbagian">
                      {(field) => (
                        <ComboboxField
                          field={field}
                          label="Bagian"
                          options={[]}
                          queryKey={["bagian-options"]}
                          queryFn={getDtBagianOptions}
                          mapData={(data) => data}
                          placeholder="Cari bagian..."
                        />
                      )}
                    </form.Field>
                  </div>

                  <form.Field name="xpass_wd">
                    {(field) => (
                      <PasswordField
                        field={field}
                        label="Password"
                        placeholder="Masukkan password"
                        autoComplete="new-password"
                      />
                    )}
                  </form.Field>

                  <form.Field name="xcpass_wd">
                    {(field) => (
                      <PasswordField
                        field={field}
                        label="Konfirmasi Password"
                        placeholder="Ulangi password"
                        autoComplete="new-password"
                      />
                    )}
                  </form.Field>
                </div>
              </div>

              <div className="shrink-0 border-t bg-white px-6 py-4 sm:px-8 dark:bg-card">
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
                          "Simpan"
                        )}
                      </span>
                    </Button>
                  )}
                </form.Subscribe>
              </div>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
