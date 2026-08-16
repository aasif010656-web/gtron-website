import { ArrowLeft, ArrowRight, KeyRound, LockKeyhole } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const login = trpc.admin.credentialLogin.useMutation({
    onSuccess: () => setLocation("/admin"),
    onError: (failure) => setError(failure.message || "Unable to sign in."),
  });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setError(""); login.mutate({ username, password });
  };
  return <main className="min-h-screen bg-[#131518] p-4 text-[#131518] sm:p-8">
    <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-6xl overflow-hidden rounded-[28px] bg-[#f8f7f3] shadow-2xl sm:min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      <section className="relative flex flex-col justify-between overflow-hidden bg-[#e23a3f] p-8 text-white sm:p-12"><div className="absolute -right-24 -top-24 h-64 w-64 rounded-full border-[24px] border-white/10" /><Link href="/" className="relative inline-flex items-center gap-2 text-sm uppercase tracking-[.18em] text-white/85"><ArrowLeft size={16} /> Back to catalogue</Link><div className="relative max-w-md py-14"><img src="/manus-storage/gtron-logo_32f11a1d.png" alt="GTRON" className="mb-16 h-20 w-auto object-contain brightness-0 invert" /><p className="mb-4 text-[10px] font-extrabold uppercase tracking-[.2em] text-white/75">Secure catalogue control</p><h1 className="font-[Barlow_Condensed,sans-serif] text-6xl font-bold uppercase leading-[.86] tracking-[-.04em] sm:text-8xl">Manage with confidence.</h1><p className="mt-7 max-w-sm text-sm leading-7 text-white/80">Update product images, prices, descriptions, specifications, category visibility, and catalogue order from one protected workspace.</p></div><div className="relative flex items-center gap-3 text-[10px] font-extrabold uppercase tracking-[.16em]"><span className="grid h-8 w-8 place-items-center bg-white/15"><KeyRound size={16} /></span> GTRON product catalogue</div></section>
      <section className="flex items-center p-8 sm:p-14"><form onSubmit={submit} className="mx-auto w-full max-w-md space-y-6" aria-label="Administrator sign in"><div className="grid h-12 w-12 place-items-center rounded-full bg-[#131518] text-white"><LockKeyhole size={19} /></div><div><p className="mb-3 text-[10px] font-extrabold uppercase tracking-[.2em] text-[#e23a3f]">Admin access</p><h2 className="font-[Barlow_Condensed,sans-serif] text-6xl font-bold uppercase leading-none">Sign in</h2><p className="mt-4 text-sm leading-6 text-[#6f6a63]">Use the administrator credentials to open the protected catalogue editor.</p></div><label className="block text-[10px] font-extrabold uppercase tracking-[.15em]">Administrator ID<input value={username} onChange={event => setUsername(event.target.value)} autoComplete="username" required className="mt-2 h-12 w-full border border-[#dedbd4] bg-white px-4 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#e23a3f]" placeholder="Enter your ID" /></label><label className="block text-[10px] font-extrabold uppercase tracking-[.15em]">Password<input value={password} onChange={event => setPassword(event.target.value)} type="password" autoComplete="current-password" required className="mt-2 h-12 w-full border border-[#dedbd4] bg-white px-4 text-sm font-normal normal-case tracking-normal outline-none focus:border-[#e23a3f]" placeholder="Enter your password" /></label>{error ? <p role="alert" className="border-l-2 border-[#e23a3f] bg-[#fff0f0] px-3 py-2 text-sm text-[#a51f24]">{error}</p> : null}<button type="submit" disabled={login.isPending} className="flex h-12 w-full items-center justify-center gap-3 bg-[#131518] text-xs font-extrabold uppercase tracking-[.14em] text-white transition hover:bg-[#e23a3f] disabled:opacity-60">{login.isPending ? "Checking credentials…" : "Open admin panel"} <ArrowRight size={17} /></button><p className="flex gap-2 text-xs leading-5 text-[#77736c]"><KeyRound size={15} className="mt-0.5 shrink-0 text-[#e23a3f]" />Credentials are checked securely on the server.</p></form></section>
    </div>
  </main>;
}
