import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { usePageTitle } from "@/lib/use-page-title";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertCircle,
  FileText,
  Mail,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { meService } from "@/services/auth.service";
import { getDashboard } from "@/services/dashboard.service";

export const Route = createFileRoute("/")({
  component: Index,
});

const animationCss = `
@keyframes sisdur-fade-up {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes sisdur-float {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-14px); }
}
@keyframes sisdur-float-slow {
  0%, 100% { transform: translate(0, 0); }
  50%      { transform: translate(-10px, 12px); }
}
@keyframes sisdur-sheen {
  0%   { transform: translateX(-150%) skewX(-20deg); }
  60%, 100% { transform: translateX(400%) skewX(-20deg); }
}
@keyframes sisdur-bar {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}
.sisdur-fade-up   { animation: sisdur-fade-up 600ms cubic-bezier(0.22, 1, 0.36, 1) both; }
.sisdur-float     { animation: sisdur-float 6s ease-in-out infinite; }
.sisdur-float-alt { animation: sisdur-float-slow 8s ease-in-out infinite; }
.sisdur-sheen     { animation: sisdur-sheen 7s ease-in-out infinite; }
.sisdur-bar       { transform-origin: left center; animation: sisdur-bar 800ms 300ms cubic-bezier(0.22, 1, 0.36, 1) both; }
@media (prefers-reduced-motion: reduce) {
  .sisdur-fade-up, .sisdur-float, .sisdur-float-alt,
  .sisdur-sheen, .sisdur-bar { animation: none !important; }
}
`;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function useCountUp(target: number, enabled: boolean, duration = 1000) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setValue(0);
      return;
    }
    if (prefersReducedMotion()) {
      setValue(target);
      return;
    }

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [target, enabled, duration]);

  return value;
}

type StatCardProps = {
  title: string;
  value: number;
  icon: LucideIcon;
  iconClass: string;
  accentClass: string;
  isLoading: boolean;
  isError: boolean;
  delay: number;
};

function StatCard({
  title,
  value,
  icon: Icon,
  iconClass,
  accentClass,
  isLoading,
  isError,
  delay,
}: StatCardProps) {
  const animated = useCountUp(value, !isLoading && !isError);

  return (
    <div className="sisdur-fade-up" style={{ animationDelay: `${delay}ms` }}>
      <Card className="group relative overflow-hidden transition-all duration-200 hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:transform-none">
        <div
          aria-hidden="true"
          className={`sisdur-bar absolute left-0 top-0 h-1 w-full ${accentClass}`}
        />

        <CardContent className="flex items-center p-5 pt-6">
          <div
            className={`mr-4 rounded-xl p-3 text-white shadow-md transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:transform-none ${iconClass}`}
          >
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>

          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>

            {isLoading ? (
              <span
                className="mt-1 block h-8 w-16 animate-pulse rounded bg-muted"
                aria-label="Memuat data"
              />
            ) : (
              <p className="text-3xl font-bold tabular-nums">
                {isError ? "-" : animated.toLocaleString("id-ID")}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Index() {
  usePageTitle("Dashboard");

  const {
    data: meResponse,
    isLoading: isMeLoading,
    isError: isMeError,
  } = useQuery({
    queryKey: ["me"],
    queryFn: meService,
  });

  const passId = meResponse?.data?.pass_id;

  const xthn = String(new Date().getFullYear());

  const {
    data: dashboardResponse,
    isLoading: isDashboardLoading,
    isError: isDashboardError,
  } = useQuery({
    queryKey: ["dashboard", xthn, passId],
    queryFn: () => getDashboard(xthn, passId!),
    enabled: Boolean(passId),
  });

  const dashboard = dashboardResponse?.data?.[0];

  const isLoading = isMeLoading || isDashboardLoading;
  const isError = isMeError || isDashboardError;

  const statistics = [
    {
      title: "Surat Masuk",
      link: "/arsip-surat-masuk",
      value: dashboard?.inbox ?? 0,
      icon: Mail,
      iconClass: "bg-gradient-to-br from-emerald-500 to-green-600",
      accentClass: "bg-gradient-to-r from-emerald-500 to-green-400",
    },
    {
      title: "Surat Keluar",
      link: "/arsip-surat-keluar",
      value: dashboard?.sent ?? 0,
      icon: FileText,
      iconClass: "bg-gradient-to-br from-teal-500 to-emerald-600",
      accentClass: "bg-gradient-to-r from-teal-500 to-emerald-400",
    },
  ];

  return (
    <div className="space-y-6">
      <style>{animationCss}</style>

      {/* <div className="sisdur-fade-up flex items-end justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          {new Date().getFullYear()}
        </span> 
      </div> */}

      <div className="sisdur-fade-up" style={{ animationDelay: "100ms" }}>
        <Card className="overflow-hidden border-0 shadow-lg">
          <div
            className="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-green-600 p-6 text-white md:p-8 dark:from-emerald-950 dark:via-emerald-900 dark:to-emerald-700"
            style={{ backgroundColor: "#047857" }}
          >
            <div
              aria-hidden="true"
              className="sisdur-float-alt pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10"
            />
            <div
              aria-hidden="true"
              className="sisdur-float pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-green-300/10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 h-full w-full opacity-30"
              style={{
                backgroundImage:
                  "radial-gradient(rgba(255,255,255,0.35) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
              }}
            />

            <div
              aria-hidden="true"
              className="sisdur-sheen pointer-events-none absolute left-0 top-0 h-full w-1/4"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)",
              }}
            />

            <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-5">
              <div className="space-y-2">
                <div className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-sm font-semibold tracking-wide">
                  <span className="relative mr-2 flex h-2 w-2">
                    <span
                      aria-hidden="true"
                      className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-300 opacity-75 motion-reduce:animate-none"
                    />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-green-300" />
                  </span>
                  SISDUR
                </div>

                <h2 className="text-2xl font-bold md:text-3xl">
                  Sistem Dokumen Persuratan
                </h2>

                <p className="max-w-2xl text-sm leading-2 text-emerald-50">
                  Kelola dokumen dan surat menyurat KSPPS Kospin JASA Syariah
                  dengan lebih mudah, cepat, dan terorganisir.
                </p>
              </div>

              <div className="mt-20 hidden md:mt-0 md:block hover:-rotate-2">
                <div className="sisdur-float flex h-[100px] w-[520px] items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg ">
                  {/* <FileText
                    className="h-14 w-14 text-white"
                    aria-hidden="true"
                  /> */}
                  <img
                    src="/surat/annisa.png"
                    alt="An-Nisa 58"
                    width="500px"
                    className="rounded-md bg-transparent "
                  />
                </div>
              </div>
            </div>
          </div>

          <CardContent className="space-y-2 p-4">
            <p className="text-sm leading-7 text-muted-foreground">
              SISDUR merupakan aplikasi yang digunakan untuk membuat, mengelola,
              menyimpan, dan mengadministrasikan berbagai dokumen yang terdapat
              di{" "}
              <strong className="text-foreground">
                KSPPS Kospin JASA Syariah
              </strong>
              .
            </p>

            <p className="text-sm leading-7 text-muted-foreground">
              Dengan adanya aplikasi ini, proses komunikasi dan pengelolaan
              dokumen serta surat menyurat diharapkan menjadi lebih efektif,
              efisien, dan terstruktur.
            </p>
          </CardContent>

          <CardFooter className="justify-end border-t bg-muted/30 px-6 py-2">
            <div className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck className="mr-2 h-4 w-4" aria-hidden="true" />
              Aplikasi KSPPS Kospin JASA Syariah
            </div>
          </CardFooter>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
        {statistics.map((item, index) => (
          <Link to={item.link} key={item.link}>
            <StatCard
              key={item.title}
              {...item}
              isLoading={isLoading}
              isError={isError}
              delay={250 + index * 120}
            />
          </Link>
        ))}
      </div>

      {isError && (
        <div
          role="alert"
          className="sisdur-fade-up flex items-start rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          <AlertCircle className="mr-2 mt-0.5 h-4 w-4 shrink-0" />
          <p>
            Gagal memuat data dashboard. Silakan muat ulang halaman atau coba
            kembali nanti.
          </p>
        </div>
      )}
    </div>
  );
}
