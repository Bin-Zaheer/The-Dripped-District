"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle, LogOut, UserRound } from "lucide-react";

type ShopifyCustomer = {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
};

type MeResponse = {
  authenticated?: boolean;
  customer?: ShopifyCustomer;
  error?: string;
};

export default function AccountClient() {
  const [customer, setCustomer] = useState<ShopifyCustomer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAccount() {
      try {
        const response = await fetch("/api/auth/shopify/me", {
          method: "GET",
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        });

        if (response.status === 401) {
          window.location.replace(
            "/api/auth/shopify/login?returnTo=%2Faccount",
          );
          return;
        }

        const payload = (await response.json()) as MeResponse;
        if (!response.ok || !payload.customer) {
          throw new Error(payload.error || "Your Shopify account could not be loaded.");
        }
        setCustomer(payload.customer);
      } catch (cause) {
        if (controller.signal.aborted) return;
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load your Shopify account.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void loadAccount();
    return () => controller.abort();
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-white px-5 text-black">
        <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-black/55">
          <LoaderCircle size={17} className="animate-spin" />
          Connecting to your Shopify account
        </div>
      </main>
    );
  }

  if (error || !customer) {
    return (
      <main className="mx-auto flex min-h-[65vh] max-w-[650px] flex-col items-center justify-center bg-white px-5 py-16 text-center text-black">
        <p className="text-[9px] font-black uppercase tracking-[0.24em] text-black/40">
          THE DRIPPED DISTRICT / ACCOUNT
        </p>
        <h1 className="mt-4 text-3xl font-black uppercase tracking-[-0.06em]">
          Account unavailable
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-black/55">
          {error || "We could not verify your Shopify customer account."}
        </p>
        <Link
          href="/api/auth/shopify/login?returnTo=%2Faccount"
          className="mt-7 inline-flex h-12 items-center justify-center bg-black px-7 text-[9px] font-black uppercase tracking-[0.18em] text-white transition-colors hover:bg-black/80"
        >
          Sign in with Shopify
        </Link>
      </main>
    );
  }

  const fullName = [customer.firstName, customer.lastName]
    .filter(Boolean)
    .join(" ");

  return (
    <main className="mx-auto min-h-[65vh] max-w-[1100px] bg-white px-5 py-14 text-black sm:px-8 lg:px-10 lg:py-20">
      <div className="border-b border-black/15 pb-7">
        <p className="text-[9px] font-black uppercase tracking-[0.24em] text-black/40">
          THE DRIPPED DISTRICT / CUSTOMER ACCOUNT
        </p>
        <h1 className="mt-4 text-4xl font-black uppercase leading-none tracking-[-0.07em] sm:text-5xl">
          MY ACCOUNT.
        </h1>
      </div>

      <section className="mt-8 flex flex-col justify-between gap-7 border border-black/15 p-6 sm:flex-row sm:items-center sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center bg-black text-white">
            <UserRound size={20} />
          </div>
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.18em] text-black/40">
              Signed in with Shopify
            </p>
            <h2 className="mt-2 text-xl font-bold uppercase tracking-[-0.04em]">
              {fullName || "Customer"}
            </h2>
            <p className="mt-1 text-sm text-black/55">{customer.email}</p>
          </div>
        </div>

        <a
          href="/api/auth/shopify/logout"
          className="inline-flex h-11 items-center justify-center gap-2 border border-black px-5 text-[9px] font-black uppercase tracking-[0.16em] transition-colors hover:bg-black hover:text-white"
        >
          <LogOut size={14} />
          Sign out
        </a>
      </section>

      <p className="mt-5 text-[10px] leading-5 text-black/45">
        Your customer account is managed securely by Shopify. Your orders,
        addresses and saved details remain associated with this Shopify account.
      </p>
    </main>
  );
}
