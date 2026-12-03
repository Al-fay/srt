import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  Building2,
  Eye,
  EyeOff,
  Hash,
  Loader,
  LogOut,
  PencilIcon,
  ShieldCheck,
} from "lucide-react";
import { usePageTitle } from "@/lib/use-page-title";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useForm } from "@tanstack/react-form";
import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  changePassword,
  meService,
  signOutService,
} from "@/services/auth.service";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  component: RouteComponent,
});

const css = `
.sisdur-pf-cover {
  position: relative;
  overflow: hidden;
  height: 8rem;
  background-color: #047857;
  background-image: linear-gradient(135deg, #065f46 0%, #047857 50%, #16a34a 100%);
}
.dark .sisdur-pf-cover {
  background-color: #064e3b;
  background-image: linear-gradient(135deg, #022c22 0%, #064e3b 50%, #047857 100%);
}
.sisdur-pf-dots {
  position: absolute; left: 0; top: 0; width: 100%; height: 100%;
  opacity: 0.3;
  background-image: radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px);
  background-size: 22px 22px;
}
.sisdur-pf-circle-a {
  position: absolute; right: -3rem; top: -4rem; width: 14rem; height: 14rem;
  border-radius: 9999px; background-color: rgba(255,255,255,0.1);
}
.sisdur-pf-circle-b {
  position: absolute; left: 3rem; bottom: -5rem; width: 11rem; height: 11rem;
  border-radius: 9999px; background-color: rgba(134,239,172,0.12);
}
.sisdur-pf-sheen {
  position: absolute; left: 0; top: 0; width: 25%; height: 100%;
  background-image: linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent);
}
.sisdur-pf-avatar-bg {
  background-color: #059669;
  background-image: linear-gradient(135deg, #059669 0%, #047857 55%, #0f766e 100%);
}
@keyframes sisdur-pf-fade-up {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes sisdur-pf-slide-in {
  from { opacity: 0; transform: translateX(-14px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes sisdur-pf-pop {
  0%   { opacity: 0; transform: scale(0.6); }
  70%  { opacity: 1; transform: scale(1.08); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes sisdur-pf-float {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-12px); }
}
@keyframes sisdur-pf-sheen {
  0%        { transform: translateX(-150%) skewX(-20deg); }
  55%, 100% { transform: translateX(450%) skewX(-20deg); }
}
.sisdur-pf-fade-up  { animation: sisdur-pf-fade-up 600ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.sisdur-pf-slide-in { animation: sisdur-pf-slide-in 500ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.sisdur-pf-pop      { animation: sisdur-pf-pop 650ms 200ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.sisdur-pf-circle-a { animation: sisdur-pf-float 8s ease-in-out infinite; }
.sisdur-pf-circle-b { animation: sisdur-pf-float 10s 1s ease-in-out infinite; }
.sisdur-pf-sheen    { animation: sisdur-pf-sheen 8s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .sisdur-pf-fade-up, .sisdur-pf-slide-in, .sisdur-pf-pop,
  .sisdur-pf-circle-a, .sisdur-pf-circle-b, .sisdur-pf-sheen {
    animation: none !important;
  }
}
`;

const inputClass =
  "transition-shadow focus-visible:border-emerald-500 focus-visible:ring-emerald-500/30";

function DetailRow({
  icon,
  label,
  value,
  delay,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  delay: number;
}) {
  return (
    <div
      className="sisdur-pf-slide-in mb-3 flex items-center rounded-xl border border-slate-200 bg-white p-3 transition-all duration-200 hover:border-emerald-300 hover:shadow-md motion-reduce:transition-none dark:border-slate-800 dark:bg-slate-950 dark:hover:border-emerald-800"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="break-words text-sm font-semibold text-slate-800 dark:text-slate-100">
          {value || "-"}
        </p>
      </div>
    </div>
  );
}

function RouteComponent() {
  usePageTitle("Profile");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [open, setOpen] = useState(false);
  const { data, isLoading } = useQuery({
    queryKey: ["me"],
    queryFn: meService,
  });

  const form = useForm({
    defaultValues: {
      xpil: 1,
      xpass_id: "",
      xpass_wd: "",
      xcpass_wd: "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        await changePassword(value);
        toast.success("Password berhasil diubah");
        handleCloseDialog();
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

  const handleCloseDialog = () => {
    form.reset();
    setShowPassword(false);
    setShowConfirmPassword(false);
    setOpen(false);
  };

  const handleSignOut = async () => {
    try {
      await signOutService();

      queryClient.clear();
    } catch (error: any) {
      toast.error("Logout gagal", {
        description: error?.message || "Terjadi kesalahan saat logout",
      });
    } finally {
      queryClient.removeQueries({
        queryKey: ["me"],
      });

      navigate({
        to: "/auth/sign-in",
      });
    }
  };

  const user = data?.data;

  const handleOpenDialog = () => {
    if (user?.pass_id) {
      form.setFieldValue("xpass_id", user.pass_id);
    }
    setOpen(true);
  };

  const initial = user?.pass_name
    ? user?.pass_name
        .split(" ")
        .map((w) => w[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  if (isLoading) {
    return (
      <Card className="w-full max-w-2xl overflow-hidden shadow-xl">
        <div className="h-32 animate-pulse bg-emerald-100 dark:bg-emerald-950" />
        <CardContent className="p-6">
          <div className="-mt-16 mb-4 flex justify-center">
            <div className="h-28 w-28 animate-pulse rounded-full border-4 border-white bg-slate-200 dark:border-slate-950 dark:bg-slate-800" />
          </div>
          <div className="mx-auto mb-2 h-5 w-48 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="mx-auto mb-6 h-4 w-32 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
          <div className="h-16 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-900" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-2xl overflow-hidden border-0 shadow-xl">
      <style>{css}</style>

      {/* Cover */}
      <div className="sisdur-pf-cover" aria-hidden="true">
        <div className="sisdur-pf-dots" />
        <div className="sisdur-pf-circle-a" />
        <div className="sisdur-pf-circle-b" />
        <div className="sisdur-pf-sheen" />
      </div>

      <CardContent className="min-w-0 p-4 pt-0 sm:p-6 sm:pt-0 md:p-8 md:pt-0">
        <div className="-mt-14 mb-6 flex flex-col items-center text-center">
          <div className="sisdur-pf-pop">
            <Avatar className="h-28 w-28 border-4 border-white shadow-lg dark:border-slate-950">
              <AvatarFallback className="sisdur-pf-avatar-bg text-3xl font-semibold text-white">
                {initial}
              </AvatarFallback>
            </Avatar>
          </div>

          <div
            className="sisdur-pf-fade-up mt-4 max-w-full min-w-0"
            style={{ animationDelay: "250ms" }}
          >
            <h2 className="truncate text-xl font-bold tracking-tight">
              {user?.pass_name?.toLocaleUpperCase()}
            </h2>

            <p className="mb-3 truncate text-sm text-muted-foreground">
              {user?.pass_id}
            </p>

            <span
              className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
                user?.aktiv
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                  : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
              }`}
            >
              <span className="relative mr-2 flex h-2 w-2" aria-hidden="true">
                {user?.aktiv && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75 motion-reduce:animate-none" />
                )}
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    user?.aktiv ? "bg-green-500" : "bg-red-500"
                  }`}
                />
              </span>
              {user?.aktiv ? "Aktif" : "Tidak Aktif"}
            </span>
          </div>
        </div>

        {/* Detail user */}
        <div className="mb-3">
          <DetailRow
            icon={<Hash className="h-5 w-5" aria-hidden="true" />}
            label="NIP/NIK"
            value={user?.nip}
            delay={350}
          />
          <DetailRow
            icon={<Building2 className="h-5 w-5" aria-hidden="true" />}
            label="Kantor"
            value={
              user?.wil_code || user?.wil_ket
                ? `${user?.wil_code ?? ""} | ${user?.wil_ket?.toUpperCase() ?? ""}`
                : ""
            }
            delay={430}
          />
          <DetailRow
            icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
            label="Level User"
            value={user?.lv_user}
            delay={510}
          />
        </div>

        {/* Aksi */}
        <div
          className="sisdur-pf-fade-up grid gap-3 sm:grid-cols-2"
          style={{ animationDelay: "600ms" }}
        >
          <Dialog
            open={open}
            onOpenChange={(value) => {
              if (!value) {
                handleCloseDialog();
              } else {
                handleOpenDialog();
              }
            }}
          >
            <DialogTrigger asChild>
              <Button
                variant="outline"
                className="w-full min-w-0 cursor-pointer border-emerald-600 text-emerald-700 transition-all duration-200 hover:-translate-y-0.5 hover:bg-emerald-50 hover:text-emerald-800 motion-reduce:transition-none motion-reduce:hover:transform-none dark:border-emerald-700 dark:text-emerald-400 dark:hover:bg-emerald-950"
              >
                <PencilIcon size={18} className="mr-2" aria-hidden="true" />
                Ubah Password
              </Button>
            </DialogTrigger>

            <DialogContent className="w-[calc(100%-2rem)] max-w-sm">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  form.handleSubmit();
                }}
              >
                <DialogHeader className="mb-3">
                  <DialogTitle>Edit password</DialogTitle>
                  <DialogDescription>
                    Lakukan perubahan pada password Anda di sini. Klik simpan
                    setelah selesai.
                  </DialogDescription>
                </DialogHeader>

                <FieldGroup>
                  <form.Field name="xpass_id">
                    {(field) => (
                      <div className="grid gap-2">
                        <Label htmlFor={field.name}>Mail</Label>
                        <Input
                          id={field.name}
                          name={field.name}
                          type="text"
                          className="bg-slate-50 dark:bg-slate-900"
                          placeholder="Masukkan mail"
                          value={field.state.value}
                          onBlur={field.handleBlur}
                          onChange={(e) => field.handleChange(e.target.value)}
                          onCopy={(e) => e.preventDefault()}
                          onCut={(e) => e.preventDefault()}
                          onPaste={(e) => e.preventDefault()}
                          onDragStart={(e) => e.preventDefault()}
                          readOnly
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
                            name={field.name}
                            type={showPassword ? "text" : "password"}
                            autoComplete="new-password"
                            className={`${inputClass} pr-11`}
                            placeholder="Masukkan password"
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            onChange={(e) => field.handleChange(e.target.value)}
                            onCopy={(e) => e.preventDefault()}
                            onCut={(e) => e.preventDefault()}
                            onPaste={(e) => e.preventDefault()}
                            onDragStart={(e) => e.preventDefault()}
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

                  <form.Field name="xcpass_wd">
                    {(field) => (
                      <div className="grid gap-2">
                        <Label htmlFor={field.name}>Konfirmasi Password</Label>

                        <div className="relative">
                          <Input
                            id={field.name}
                            name={field.name}
                            type={showConfirmPassword ? "text" : "password"}
                            className={`${inputClass} pr-11`}
                            value={field.state.value}
                            onBlur={field.handleBlur}
                            placeholder="Masukkan konfirmasi password"
                            onChange={(e) => field.handleChange(e.target.value)}
                          />

                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:bg-transparent hover:text-emerald-700"
                            aria-label={
                              showConfirmPassword
                                ? "Sembunyikan konfirmasi password"
                                : "Tampilkan konfirmasi password"
                            }
                          >
                            {showConfirmPassword ? (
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
                </FieldGroup>

                <DialogFooter className="mt-4 flex-col-reverse sm:flex-row">
                  <DialogClose asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="mt-2 w-full sm:mr-2 sm:mt-0 sm:w-auto"
                      onClick={handleCloseDialog}
                    >
                      Batal
                    </Button>
                  </DialogClose>

                  <form.Subscribe selector={(state) => state.isSubmitting}>
                    {(isSubmitting) => (
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full cursor-pointer bg-emerald-600 text-white hover:bg-emerald-700 sm:w-auto"
                      >
                        {isSubmitting ? (
                          <Loader className="h-5 w-5 animate-spin" />
                        ) : (
                          "Simpan"
                        )}
                      </Button>
                    )}
                  </form.Subscribe>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Button
            variant="destructive"
            className="w-full cursor-pointer transition-all duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:transform-none"
            onClick={handleSignOut}
          >
            <LogOut size={18} className="mr-2" aria-hidden="true" />
            Logout
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
