"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { StudioSelect } from "@/components/StudioSelect";
import { StudioShell } from "@/components/StudioShell";

interface Offer {
  id: string;
  title: string;
  category: string;
  discount: string;
  status: string;
  dateRange: string;
  description: string;
}

const CARD_ANIMS = [
  "anim-scale-pop anim-delay-1",
  "anim-enter anim-delay-2",
  "anim-slide-left anim-delay-3",
];

export default function OfferManagementPage() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Flash Drop");
  const [discount, setDiscount] = useState("");
  const [status, setStatus] = useState("Active");
  const [dateRange, setDateRange] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  const loadOffers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/offers");
      const data = (await res.json()) as { offers?: Offer[]; error?: string };
      if (!res.ok) {
        setError(data.error || "Failed to load offers from MongoDB.");
      } else {
        setOffers(data.offers || []);
      }
    } catch {
      setError("Network error while loading offers.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/offers")
      .then(async (res) => {
        const data = (await res.json()) as { offers?: Offer[]; error?: string };
        if (!res.ok) throw new Error(data.error || "Failed to load offers from MongoDB.");
        return data.offers || [];
      })
      .then((list) => {
        if (active) {
          setOffers(list);
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Network error while loading offers.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateOffer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/offers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          discount,
          status,
          dateRange,
          description,
        }),
      });
      if (res.ok) {
        toast.success("Offer Created!", {
          description: `${title} saved to MongoDB.`,
        });
        setModalOpen(false);
        setTitle("");
        setDiscount("");
        setDateRange("");
        setDescription("");
        await loadOffers();
      } else {
        toast.error("Failed to Create Offer");
      }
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
              IMPRESSIVE TATTOO STUDIOZ / OFFER MANAGEMENT
            </p>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Active &amp; Scheduled Studio Offers
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary rounded-md"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-lg">Create New Offer</span>
            </button>
          </div>
        </header>

        <div className="flex-1 p-gutter-md lg:p-gutter-lg w-full flex flex-col gap-gutter-md">
          {error && (
            <div className="p-3.5 rounded-md bg-warning-soft border border-outline text-warning-text font-body text-body-md">
              {error}
            </div>
          )}

          {loading ? (
            <p className="font-body text-body-md text-on-surface-variant">
              Loading offers from MongoDB...
            </p>
          ) : offers.length === 0 ? (
            <p className="font-body text-body-md text-on-surface-variant">
              No offers found in MongoDB. Click &ldquo;Create New Offer&rdquo;
              to add one.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
              {offers.map((offer, idx) => {
                const isFirst = idx === 0;
                const isScheduled = offer.status === "Scheduled";

                return (
                  <article
                    key={offer.id}
                    className={`${CARD_ANIMS[idx % CARD_ANIMS.length]} bg-surface border border-outline rounded-lg overflow-hidden shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col transition-transform duration-state-change hover:-translate-y-0.5`}
                  >
                    <header
                      className={
                        isFirst
                          ? "bg-gradient-to-r from-primary to-primary-end text-on-primary p-5 flex items-center justify-between gap-3"
                          : isScheduled
                            ? "bg-surface-container-high border-b border-outline p-5 flex items-center justify-between gap-3"
                            : "bg-surface-container border-b border-outline p-5 flex items-center justify-between gap-3"
                      }
                    >
                      <div>
                        <span
                          className={`font-label text-label-sm uppercase ${
                            isFirst
                              ? "opacity-90"
                              : isScheduled
                                ? "text-on-surface-variant"
                                : "text-primary"
                          }`}
                        >
                          {offer.category}
                        </span>
                        <h2
                          className={`font-title text-title-md mt-0.5 ${
                            isFirst ? "" : "text-on-surface"
                          }`}
                        >
                          {offer.title}
                        </h2>
                      </div>
                      <span
                        className={`font-label text-label-lg px-3 py-1 rounded-full shrink-0 ${
                          isFirst
                            ? "bg-surface text-primary"
                            : isScheduled
                              ? "bg-surface text-on-surface border border-outline"
                              : "bg-primary-container text-on-primary-container"
                        }`}
                      >
                        {offer.discount}
                      </span>
                    </header>
                    <div className="p-5 flex-1 flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span
                          className={`px-2.5 py-0.5 rounded-full font-label text-label-sm ${
                            isScheduled
                              ? "bg-warning-soft text-warning-text"
                              : "bg-success-soft text-success-text"
                          }`}
                        >
                          {offer.status}
                        </span>
                        <span className="font-label text-label-sm text-on-surface-variant tabular-nums">
                          {offer.dateRange}
                        </span>
                      </div>
                      <p className="font-body text-body-md text-on-surface-variant">
                        {offer.description}
                      </p>
                    </div>
                    <footer className="px-5 pb-5">
                      <Link
                        href="/whatsapp-campaigns"
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary rounded-md font-label text-label-lg"
                      >
                        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                          chat
                        </span>
                        <span>Use in WhatsApp Campaign</span>
                      </Link>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Create Offer Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-surface/25"
        >
          <form
            onSubmit={handleCreateOffer}
            className="w-full max-w-lg bg-surface border border-outline rounded-lg p-gutter-lg flex flex-col gap-4 shadow-[0_1px_2px_0_rgba(24,24,27,0.04)]"
          >
            <h2 className="font-headline text-headline-md text-on-surface">
              Create New Studio Offer
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Offer Title *
              </span>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Spring Botanical Flash"
                className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Discount *
                </span>
                <input
                  type="text"
                  required
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  placeholder="20% OFF"
                  className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md"
                />
              </label>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Status
                </span>
                <StudioSelect
                  value={status}
                  onChange={setStatus}
                  ariaLabel="Status"
                  options={[
                    { value: "Active", label: "Active" },
                    { value: "Scheduled", label: "Scheduled" },
                  ]}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Category
                </span>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Date Range
                </span>
                <input
                  type="text"
                  value={dateRange}
                  onChange={(e) => setDateRange(e.target.value)}
                  placeholder="Dec 15 – Dec 30, 2026"
                  className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                Description *
              </span>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md"
              />
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-surface border border-outline rounded-md font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-gradient-to-r from-primary to-primary-end text-on-primary rounded-md font-label text-label-lg disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Offer"}
              </button>
            </div>
          </form>
        </div>
      )}
    </StudioShell>
  );
}
