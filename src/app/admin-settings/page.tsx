"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { StudioShell } from "@/components/StudioShell";

interface MongoHealth {
  healthy: boolean;
  cluster: string;
  database: string;
  collectionsCount: number;
  lastChecked: string;
  error?: string;
}

interface StudioSettings {
  shopName: string;
  address: string;
  whatsappNumber: string;
  whatsappPhoneNumberId?: string;
  hasWhatsappToken?: boolean;
  cloudApiConfigured?: boolean;
  defaultOptOutFooter: string;
  rateThrottle: number;
  strictOptIn: boolean;
}

export default function AdminSettingsPage() {
  const [saving, setSaving] = useState(false);
  const [dbStatus, setDbStatus] = useState<MongoHealth | null>(null);
  const [checkingDb, setCheckingDb] = useState(false);

  const [shopName, setShopName] = useState("");
  const [address, setAddress] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("+91 87606 61182");
  const [whatsappPhoneNumberId, setWhatsappPhoneNumberId] = useState("");
  const [whatsappAccessToken, setWhatsappAccessToken] = useState("");
  const [cloudApiConfigured, setCloudApiConfigured] = useState(false);
  const [defaultOptOutFooter, setDefaultOptOutFooter] = useState("");
  const [rateThrottle, setRateThrottle] = useState(60);
  const [strictOptIn, setStrictOptIn] = useState(true);

  const checkDb = useCallback(async () => {
    setCheckingDb(true);
    try {
      const res = await fetch("/api/health/db");
      const data = (await res.json()) as { mongodb: MongoHealth };
      setDbStatus(data.mongodb);
    } catch {
      setDbStatus({
        healthy: false,
        cluster: "Cluster0 (cluster0.jpknpby.mongodb.net)",
        database: "impressive_tattoo_crm",
        collectionsCount: 0,
        lastChecked: new Date().toISOString(),
        error: "Failed to reach /api/health/db",
      });
    } finally {
      setCheckingDb(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/health/db")
      .then((res) => res.json() as Promise<{ mongodb: MongoHealth }>)
      .then((data) => {
        if (active) setDbStatus(data.mongodb);
      })
      .catch(() => {});

    fetch("/api/settings")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { settings?: StudioSettings | null } | null) => {
        if (active && data?.settings) {
          setShopName(data.settings.shopName);
          setAddress(data.settings.address);
          setWhatsappNumber(data.settings.whatsappNumber || "+91 87606 61182");
          setWhatsappPhoneNumberId(data.settings.whatsappPhoneNumberId || "");
          setCloudApiConfigured(Boolean(data.settings.cloudApiConfigured));
          setDefaultOptOutFooter(data.settings.defaultOptOutFooter);
          setRateThrottle(data.settings.rateThrottle);
          setStrictOptIn(data.settings.strictOptIn);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName,
          address,
          whatsappNumber,
          whatsappPhoneNumberId,
          whatsappAccessToken,
          defaultOptOutFooter,
          rateThrottle,
          strictOptIn,
        }),
      });
      if (res.ok) {
        if (whatsappPhoneNumberId.trim() && whatsappAccessToken.trim()) {
          setCloudApiConfigured(true);
        }
        setWhatsappAccessToken("");
        toast.success("Settings Saved", {
          description: "Configuration saved to MongoDB.",
        });
      } else {
        toast.error("Save Failed", {
          description: "Unable to save settings.",
        });
      }
    } catch {
      toast.error("Network Error", {
        description: "Unable to save settings.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <StudioShell>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-surface border-b border-outline px-gutter-md lg:px-gutter-lg py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md min-h-[72px]">
          <div>
            <p className="font-label text-label-sm uppercase text-on-surface-variant">
              IMPRESSIVE TATTOO STUDIOZ / ADMIN SETTINGS
            </p>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Admin Settings &amp; API Configuration
            </h1>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-end hover:opacity-95 disabled:opacity-50 text-on-primary rounded-md"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              save
            </span>
            <span className="font-label text-label-lg">
              {saving ? "Saving..." : "Save Configuration"}
            </span>
          </button>
        </header>

        <div className="flex-1 p-gutter-md lg:p-gutter-lg w-full flex flex-col gap-gutter-md">
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-gutter-lg items-stretch">
            {/* Card 1: Studio Profile */}
            <section className="anim-slide-right anim-delay-1 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-on-surface">
                1. Studio Profile
              </h2>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Shop Name
                </span>
                <input
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="IMPRESSIVE TATTOO STUDIOZ"
                  className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Studio Address
                </span>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Studio street address"
                  className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Official WhatsApp Business Number
                </span>
                <input
                  type="tel"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="+91 87606 61182"
                  className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md font-mono text-mono-md text-on-surface"
                />
              </label>
            </section>

            {/* Card 2: WhatsApp Business Cloud API */}
            <section className="anim-slide-left anim-delay-2 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-on-surface">
                  2. WhatsApp Business Cloud API
                </h2>
                <span
                  className={
                    cloudApiConfigured
                      ? "px-2.5 py-0.5 rounded-full bg-success-soft text-success-text font-label text-label-sm"
                      : "px-2.5 py-0.5 rounded-full bg-warning-soft text-warning-text font-label text-label-sm"
                  }
                >
                  {cloudApiConfigured ? "v21.0 Connected" : "Setup Required"}
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface-variant">
                To send automated background messages from{" "}
                <span className="font-mono text-on-surface">+91 87606 61182</span>,
                enter your Meta WhatsApp Business Phone Number ID and Access Token
                below (or set <span className="font-mono">WHATSAPP_PHONE_NUMBER_ID</span>{" "}
                and <span className="font-mono">WHATSAPP_ACCESS_TOKEN</span> in{" "}
                <span className="font-mono">.env</span>).
              </p>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Meta Phone Number ID
                </span>
                <input
                  type="text"
                  value={whatsappPhoneNumberId}
                  onChange={(e) => setWhatsappPhoneNumberId(e.target.value)}
                  placeholder="Enter Meta Phone Number ID for 87606 61182"
                  className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md font-mono text-mono-md text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Meta Permanent Access Token
                </span>
                <input
                  type="password"
                  value={whatsappAccessToken}
                  onChange={(e) => setWhatsappAccessToken(e.target.value)}
                  placeholder={
                    cloudApiConfigured
                      ? "Token configured (enter new token to replace)"
                      : "Paste Meta WhatsApp Cloud API access token"
                  }
                  className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md font-mono text-mono-md text-on-surface"
                />
              </label>
            </section>

            {/* Card 3: Marketing & Compliance Guardrails */}
            <section className="anim-enter anim-delay-3 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col gap-4">
              <h2 className="font-headline text-headline-md text-on-surface">
                3. Marketing &amp; Compliance Guardrails
              </h2>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Default Opt-Out Footer
                </span>
                <input
                  type="text"
                  value={defaultOptOutFooter}
                  onChange={(e) => setDefaultOptOutFooter(e.target.value)}
                  placeholder="Reply STOP to unsubscribe."
                  className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Rate Throttle (msgs/min)
                </span>
                <input
                  type="number"
                  value={rateThrottle}
                  onChange={(e) => setRateThrottle(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md font-mono text-mono-md text-on-surface"
                />
              </label>
              <label className="flex items-center justify-between p-3 rounded-md bg-primary-container border border-outline cursor-pointer">
                <span className="font-label text-label-lg text-on-surface">
                  Strict Opt-In Enforcement
                </span>
                <input
                  type="checkbox"
                  checked={strictOptIn}
                  onChange={(e) => setStrictOptIn(e.target.checked)}
                  className="rounded border-primary text-primary focus:ring-primary"
                />
              </label>
            </section>

            {/* Card 4: MongoDB Atlas Database Status */}
            <section className="anim-scale-pop anim-delay-4 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-headline text-headline-md text-on-surface">
                  4. MongoDB Atlas Database Status
                </h2>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                    dbStatus?.healthy
                      ? "bg-success-soft text-success-text"
                      : "bg-warning-soft text-warning-text"
                  }`}
                >
                  {dbStatus === null
                    ? "Checking..."
                    : dbStatus.healthy
                      ? "Connected"
                      : "Needs Password in .env"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-md bg-surface-container border border-outline">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                    Atlas Cluster
                  </span>
                  <span className="font-mono text-mono-md text-on-surface">
                    {dbStatus?.cluster ?? "Cluster0"}
                  </span>
                </div>
                <div className="p-3.5 rounded-md bg-surface-container border border-outline">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant block">
                    Database &amp; Collections
                  </span>
                  <span className="font-mono text-mono-md text-on-surface">
                    {dbStatus
                      ? `${dbStatus.database} (${dbStatus.collectionsCount})`
                      : "impressive_tattoo_crm"}
                  </span>
                </div>
              </div>
              {dbStatus?.error && (
                <p className="font-mono text-mono-md text-warning-text bg-warning-soft p-2.5 rounded-md border border-outline">
                  {dbStatus.error}
                </p>
              )}
              <div className="p-3.5 rounded-md bg-surface-container border border-outline flex items-center justify-between gap-3">
                <span className="font-body text-body-md text-on-surface-variant">
                  {dbStatus
                    ? `Checked: ${new Date(dbStatus.lastChecked).toLocaleTimeString()}`
                    : "Checking connection..."}
                </span>
                <button
                  type="button"
                  onClick={() => void checkDb()}
                  disabled={checkingDb}
                  className="px-3 py-1.5 rounded-md bg-surface hover:bg-surface-container-high border border-outline font-label text-label-sm text-on-surface disabled:opacity-50"
                >
                  {checkingDb ? "Testing..." : "Test Connection"}
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </StudioShell>
  );
}
