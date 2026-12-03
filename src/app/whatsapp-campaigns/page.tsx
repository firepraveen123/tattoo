"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { StudioSelect } from "@/components/StudioSelect";
import { StudioShell } from "@/components/StudioShell";

interface Recipient {
  id: string;
  name: string;
  phone: string;
  style: string;
}

interface Offer {
  id: string;
  title: string;
  discount: string;
  dateRange: string;
  description?: string;
}

function buildOfferMessage(offer: Offer): string {
  const lines = [
    `Hi {{customer_name}}!`,
    `*${offer.title}${offer.discount ? ` (${offer.discount} OFF)` : ""}*`,
  ];
  if (offer.description?.trim()) {
    lines.push(offer.description.trim());
  }
  if (offer.dateRange?.trim()) {
    lines.push(`Valid: ${offer.dateRange.trim()}`);
  }
  lines.push(`Book your appointment with IMPRESSIVE TATTOO STUDIOZ!`);
  return lines.join("\n");
}

interface Campaign {
  id: string;
  title: string;
  sent: number;
  delivered: number;
  read: number;
  failed: number;
  createdAt: string;
}

const DEFAULT_MESSAGE = `Hi {{customer_name}}!
We have exciting new tattoo offers at our studio!
Contact us to book your appointment.
Thank you for choosing IMPRESSIVE TATTOO STUDIOZ!`;

const TEMPLATES: Record<string, string> = {
  flash: DEFAULT_MESSAGE,
  aftercare: `Hi {{customer_name}}!
Checking in 7 days after your session at IMPRESSIVE TATTOO STUDIOZ.
Keep applying a thin layer of fragrance-free balm and avoid direct sun.
Reply here if you'd like an artist healing check!`,
  vip: `Hi {{customer_name}}!
As a returning collector, you have early access to our residency slots.
Reply BOOK to reserve your priority chair before public release.`,
};

export default function WhatsAppCampaignsPage() {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [campaignTitle, setCampaignTitle] = useState("");
  const [templateKey, setTemplateKey] = useState("flash");
  const [selectedOfferId, setSelectedOfferId] = useState("");
  const [message, setMessage] = useState(DEFAULT_MESSAGE);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState(false);
  const [waLinks, setWaLinks] = useState<
    Array<{ name: string; phone: string; url: string }>
  >([]);
  const [waWarning, setWaWarning] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [custRes, offerRes, campRes] = await Promise.all([
        fetch("/api/customers?consent=Opted-In"),
        fetch("/api/offers"),
        fetch("/api/campaigns"),
      ]);

      const custData = (await custRes.json()) as {
        customers?: Recipient[];
        error?: string;
      };
      const offerData = (await offerRes.json()) as { offers?: Offer[] };
      const campData = (await campRes.json()) as { campaigns?: Campaign[] };

      if (!custRes.ok) {
        setError(custData.error || "Failed to load MongoDB data.");
      } else {
        const list = custData.customers || [];
        setRecipients(list);
        setSelectedIds(list.map((r) => r.id));
      }
      const offerList = offerData.offers || [];
      setOffers(offerList);
      if (offerList.length > 0) {
        const params = new URLSearchParams(window.location.search);
        const queryOfferId = params.get("offer");
        const initialOffer =
          (queryOfferId && offerList.find((o) => o.id === queryOfferId)) ||
          offerList[0];
        setSelectedOfferId(initialOffer.id);
        setMessage(buildOfferMessage(initialOffer));
      }
      setCampaigns(campData.campaigns || []);
    } catch {
      setError("Network error while loading campaign data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/customers?consent=Opted-In"),
      fetch("/api/offers"),
      fetch("/api/campaigns"),
    ])
      .then(async ([custRes, offerRes, campRes]) => {
        const custData = (await custRes.json()) as {
          customers?: Recipient[];
          error?: string;
        };
        const offerData = (await offerRes.json()) as { offers?: Offer[] };
        const campData = (await campRes.json()) as { campaigns?: Campaign[] };
        if (!active) return;

        if (!custRes.ok) {
          setError(custData.error || "Failed to load MongoDB data.");
        } else {
          const list = custData.customers || [];
          setRecipients(list);
          setSelectedIds(list.map((r) => r.id));
        }
        const offerList = offerData.offers || [];
        setOffers(offerList);
        if (offerList.length > 0) {
          const params = new URLSearchParams(window.location.search);
          const queryOfferId = params.get("offer");
          const initialOffer =
            (queryOfferId && offerList.find((o) => o.id === queryOfferId)) ||
            offerList[0];
          setSelectedOfferId(initialOffer.id);
          setMessage(buildOfferMessage(initialOffer));
        }
        setCampaigns(campData.campaigns || []);
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setError("Network error while loading campaign data.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const activeOffer = offers.find((o) => o.id === selectedOfferId) || null;
  const firstCheckedName =
    recipients.find((r) => selectedIds.includes(r.id))?.name.split(" ")[0] ??
    "Client";
  const previewText = message.replace(/\{\{customer_name\}\}/g, firstCheckedName);

  function toggleRecipient(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function handleOfferChange(offerId: string) {
    setSelectedOfferId(offerId);
    const chosen = offers.find((o) => o.id === offerId);
    if (chosen) {
      setMessage(buildOfferMessage(chosen));
      if (!campaignTitle.trim()) {
        setCampaignTitle(chosen.title);
      }
    } else if (TEMPLATES[templateKey]) {
      setMessage(TEMPLATES[templateKey]);
    }
  }

  function handleTemplateChange(val: string) {
    setTemplateKey(val);
    if (TEMPLATES[val]) {
      setMessage(TEMPLATES[val]);
    }
  }

  async function handleSendCampaign() {
    setSending(true);
    setWaLinks([]);
    setWaWarning("");
    try {
      const selectedRecipients = recipients
        .filter((r) => selectedIds.includes(r.id))
        .map((r) => ({ id: r.id, name: r.name, phone: r.phone }));

      const res = await fetch("/api/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: campaignTitle,
          message,
          offerTitle: activeOffer?.title || "",
          recipientCount: selectedRecipients.length,
          recipients: selectedRecipients,
        }),
      });
      const data = (await res.json()) as {
        mode?: "cloud_api" | "wa_link";
        waLinks?: Array<{ name: string; phone: string; url: string }>;
        warning?: string;
        error?: string;
        campaign?: { sent?: number; failed?: number };
      };

      if (!res.ok) {
        toast.error("Campaign Failed", {
          description: data.error || "Unable to send WhatsApp messages.",
        });
        return;
      }

      setConfirmOpen(false);
      setCampaignTitle("");
      await loadData();

      if (data.mode === "cloud_api") {
        const sentCount = data.campaign?.sent ?? selectedRecipients.length;
        toast.success("WhatsApp Messages Sent!", {
          description: `Delivered via Meta Cloud API to ${sentCount} opted-in recipient(s).`,
        });
        setSentNotice(true);
      } else {
        const links = data.waLinks || [];
        setWaLinks(links);
        setWaWarning(
          data.warning ||
            "Meta WhatsApp Cloud API credentials are not configured. Click below to send via WhatsApp directly."
        );
        toast.info("Send via WhatsApp Web", {
          description:
            "Meta Cloud API token not configured — opening direct WhatsApp link.",
        });
        if (links.length === 1 && links[0]?.url) {
          window.open(links[0].url, "_blank", "noopener,noreferrer");
        }
      }
    } finally {
      setSending(false);
    }
  }

  return (
    <StudioShell>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-surface border-b border-outline px-gutter-md lg:px-gutter-lg py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md min-h-[72px]">
          <div>
            <p className="font-label text-label-sm uppercase text-on-surface-variant">
              IMPRESSIVE TATTOO STUDIOZ / WHATSAPP CAMPAIGNS
            </p>
            <h1 className="font-headline text-headline-lg text-on-surface">
              WhatsApp Marketing Campaign
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/customer-registration"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-surface hover:bg-surface-container-high text-on-surface border border-outline rounded-md"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-lg">New Client</span>
            </Link>
            <button
              type="button"
              disabled={selectedIds.length === 0}
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-end hover:opacity-95 disabled:opacity-50 text-on-primary rounded-md"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                send
              </span>
              <span className="font-label text-label-lg">
                Review &amp; Send Campaign
              </span>
            </button>
          </div>
        </header>

        <div className="flex-1 p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-lg w-full">
          {error && (
            <div className="p-3.5 rounded-md bg-warning-soft border border-outline text-warning-text font-body text-body-md">
              {error}
            </div>
          )}

          {sentNotice && (
            <div className="p-3.5 rounded-md bg-success-soft border border-outline text-success-text font-label text-label-lg flex items-center justify-between gap-3">
              <span>
                WhatsApp messages dispatched via Meta Cloud API to{" "}
                {selectedIds.length} opted-in recipient(s).
              </span>
              <button
                type="button"
                onClick={() => setSentNotice(false)}
                className="text-success-text hover:underline font-label text-label-sm"
              >
                Dismiss
              </button>
            </div>
          )}

          {waLinks.length > 0 && (
            <div className="p-4 rounded-md bg-warning-soft border border-outline text-warning-text flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-label text-label-lg">
                    Direct WhatsApp Send Required (Cloud API Not Configured)
                  </p>
                  <p className="font-body text-body-md mt-0.5">{waWarning}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setWaLinks([])}
                  className="font-label text-label-sm underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {waLinks.map((item) => (
                  <a
                    key={`${item.phone}-${item.name}`}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md bg-[#25D366] hover:opacity-95 text-white font-label text-label-sm"
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      chat
                    </span>
                    <span>
                      Send to {item.name} ({item.phone})
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* 12-Column Asymmetric Split */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-gutter-lg items-start">
            {/* Left 7 Cols */}
            <div className="xl:col-span-7 flex flex-col gap-gutter-lg">
              {/* Step 1: Audience Selection */}
              <section className="anim-slide-right bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-headline text-headline-md text-on-surface">
                      1. Audience Selection (Opted-In Only)
                    </h2>
                    <p className="font-body text-body-md text-on-surface-variant">
                      Loaded live from MongoDB opted-in customer records.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
                    Selected Recipients: {selectedIds.length}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedIds(recipients.map((r) => r.id))}
                    className="px-3 py-1.5 rounded-full bg-gradient-to-r from-primary to-primary-end text-on-primary font-label text-label-sm"
                  >
                    Select All Opted-In
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="px-3 py-1.5 rounded-full bg-surface-container border border-outline font-label text-label-sm text-on-surface"
                  >
                    Clear Selection
                  </button>
                </div>

                <div className="border border-outline rounded-md divide-y divide-outline max-h-64 overflow-y-auto">
                  {loading ? (
                    <p className="p-4 text-body-md text-on-surface-variant">
                      Loading opted-in customers from MongoDB...
                    </p>
                  ) : recipients.length === 0 ? (
                    <p className="p-4 text-body-md text-on-surface-variant">
                      No opted-in customers found.
                    </p>
                  ) : (
                    recipients.map((r) => {
                      const checked = selectedIds.includes(r.id);
                      return (
                        <label
                          key={r.id}
                          className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-surface-container cursor-pointer"
                        >
                          <span className="flex items-center gap-3">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleRecipient(r.id)}
                              className="rounded border-outline text-primary focus:ring-primary"
                            />
                            <span>
                              <span className="font-body text-body-md text-on-surface block">
                                {r.name}
                              </span>
                              <span className="font-mono text-mono-md text-on-surface-variant">
                                {r.phone} · {r.style}
                              </span>
                            </span>
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-success-soft text-success-text font-label text-label-sm">
                            Opted-In
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </section>

              {/* Step 2: Message Template & Offer Poster */}
              <section className="anim-enter anim-delay-1 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col gap-4">
                <h2 className="font-headline text-headline-md text-on-surface">
                  2. Message Template &amp; Offer Poster
                </h2>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm uppercase text-on-surface-variant">
                    Campaign Title
                  </span>
                  <input
                    type="text"
                    value={campaignTitle}
                    onChange={(e) => setCampaignTitle(e.target.value)}
                    placeholder="e.g. Winter Fine Line Flash Blast"
                    className="w-full px-3 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant">
                      Saved Template
                    </span>
                    <StudioSelect
                      value={templateKey}
                      onChange={handleTemplateChange}
                      ariaLabel="Saved Template"
                      options={[
                        { value: "flash", label: "Weekly Flash & Studio Offer" },
                        { value: "aftercare", label: "7-Day Tattoo Aftercare Check-in" },
                        { value: "vip", label: "VIP Returning Client Priority" },
                      ]}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant">
                      Attach MongoDB Offer
                    </span>
                    <StudioSelect
                      value={selectedOfferId}
                      onChange={handleOfferChange}
                      ariaLabel="Attach MongoDB Offer"
                      options={[
                        ...offers.map((o) => ({
                          value: o.id,
                          label: `${o.title} (${o.discount})`,
                        })),
                        { value: "", label: "No Offer Attached" },
                      ]}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-sm uppercase text-on-surface-variant">
                      WhatsApp Message Body
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setMessage((prev) => `${prev} {{customer_name}}`)
                      }
                      className="font-mono text-mono-md text-primary hover:underline"
                    >
                      + Insert {"{{customer_name}}"}
                    </button>
                  </div>
                  <textarea
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                  <p className="font-body text-body-md text-on-surface-variant">
                    Auto-filled from your selected offer (you can also edit it freely).{" "}
                    <span className="font-mono text-on-surface">{"{{customer_name}}"}</span>{" "}
                    automatically becomes each client&apos;s first name.
                  </p>
                </div>
              </section>
            </div>

            {/* Right 5 Cols: Sticky Live Mobile Phone Preview */}
            <aside className="anim-slide-left anim-delay-2 xl:col-span-5 xl:sticky xl:top-6 bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col items-center gap-4">
              <div className="w-full flex items-center justify-between">
                <h2 className="font-headline text-headline-md text-on-surface">
                  Live WhatsApp Preview
                </h2>
                <span className="px-2.5 py-1 rounded-full bg-surface-container-high font-label text-label-sm text-on-surface-variant">
                  iOS / Android
                </span>
              </div>

              <div className="w-full max-w-sm border-4 border-on-surface rounded-lg overflow-hidden shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
                <div className="bg-gradient-to-r from-primary to-primary-end text-on-primary px-4 py-3 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-surface text-primary flex items-center justify-center font-headline text-label-sm shrink-0">
                    INK
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-label text-label-lg truncate">
                        IMPRESSIVE TATTOO STUDIOZ
                      </span>
                      <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                        verified
                      </span>
                    </div>
                    <span className="font-label text-label-sm opacity-90 block">
                      Official Business Account
                    </span>
                  </div>
                </div>

                <div className="bg-wa-chat-canvas p-4 min-h-[340px] flex flex-col gap-3">
                  {activeOffer && (
                    <div className="bg-surface rounded-md overflow-hidden border border-outline">
                      <div className="bg-gradient-to-r from-primary to-primary-end text-on-primary p-3 flex items-center justify-between">
                        <span className="font-label text-label-sm uppercase">
                          {activeOffer.title}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-surface text-primary font-label text-label-sm">
                          {activeOffer.discount}
                        </span>
                      </div>
                      <p className="p-2.5 font-label text-label-sm text-on-surface-variant">
                        {activeOffer.dateRange}
                      </p>
                    </div>
                  )}

                  <div className="bg-wa-bubble-bg rounded-md p-3.5 border border-outline self-end max-w-[92%]">
                    <p className="font-body text-body-md text-on-surface whitespace-pre-line">
                      {previewText}
                    </p>
                    <p className="font-label text-label-sm text-on-surface-variant mt-2 pt-2 border-t border-outline">
                      Reply STOP to unsubscribe.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>

          {/* Campaign History & Live Delivery Report Table */}
          <section className="anim-scale-pop anim-delay-3 bg-surface border border-outline rounded-lg overflow-hidden shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
            <div className="px-gutter-lg py-4 border-b border-outline flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-on-surface">
                Campaign History &amp; Delivery Reports
              </h2>
              <span className="font-label text-label-sm text-on-surface-variant uppercase">
                MongoDB Synced
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container border-b border-outline">
                  <tr>
                    <th scope="col" className="px-gutter-lg py-3 font-label text-label-sm uppercase text-on-surface-variant">
                      Campaign
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface-variant text-right">
                      Sent
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface-variant text-right">
                      Delivered
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface-variant text-right">
                      Read
                    </th>
                    <th scope="col" className="px-gutter-lg py-3 font-label text-label-sm uppercase text-on-surface-variant text-right">
                      Failed
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {campaigns.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-gutter-lg py-6 text-center text-body-md text-on-surface-variant"
                      >
                        {loading ? "Loading campaigns..." : "No campaigns stored in MongoDB yet."}
                      </td>
                    </tr>
                  ) : (
                    campaigns.map((c) => (
                      <tr key={c.id}>
                        <td className="px-gutter-lg py-3.5">
                          <div className="font-body text-body-md text-on-surface">
                            {c.title}
                          </div>
                          <div className="font-label text-label-sm text-on-surface-variant">
                            {c.createdAt ? new Date(c.createdAt).toLocaleString() : ""}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-right font-mono text-mono-md tabular-nums">
                          {c.sent}
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span className="px-2.5 py-0.5 rounded-full bg-info-soft text-info-text font-label text-label-sm tabular-nums">
                            {c.delivered}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <span className="px-2.5 py-0.5 rounded-full bg-success-soft text-success-text font-label text-label-sm tabular-nums">
                            {c.read}
                          </span>
                        </td>
                        <td className="px-gutter-lg py-3.5 text-right">
                          <span className="px-2.5 py-0.5 rounded-full bg-warning-soft text-warning-text font-label text-label-sm tabular-nums">
                            {c.failed}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>

      {/* Confirmation Modal */}
      {confirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/25"
        >
          <div className="w-full max-w-md bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-4 shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]">
            <h2 className="font-headline text-headline-md text-on-surface">
              Confirm WhatsApp Broadcast
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              You are about to dispatch this campaign to{" "}
              <strong className="text-on-surface">
                {selectedIds.length} opted-in clients
              </strong>{" "}
              and log it to MongoDB.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 bg-surface border border-outline rounded-md font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={sending}
                onClick={() => void handleSendCampaign()}
                className="px-4 py-2 bg-gradient-to-r from-primary to-primary-end text-on-primary rounded-md font-label text-label-lg disabled:opacity-50"
              >
                {sending ? "Sending..." : "Send Now"}
              </button>
            </div>
          </div>
        </div>
      )}
    </StudioShell>
  );
}
