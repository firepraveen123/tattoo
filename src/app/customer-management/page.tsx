"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { getAfterCareWhatsAppUrl, type AfterCareLang } from "@/lib/after-care";
import { StudioDatePicker } from "@/components/StudioDatePicker";
import { StudioSelect } from "@/components/StudioSelect";
import { StudioShell } from "@/components/StudioShell";

interface Customer {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  style: string;
  snippet: string;
  firstVisit: string;
  amount?: number;
  consent: string;
}

function ConsentPill({ status }: { status: string }) {
  if (status === "Opted-In") {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm bg-success-soft text-success-text whitespace-nowrap">
        Opted-In
      </span>
    );
  }
  if (status === "Unsubscribed") {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm bg-warning-soft text-warning-text whitespace-nowrap">
        Unsubscribed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm bg-primary-container text-on-primary-container whitespace-nowrap">
      Do-Not-Contact
    </span>
  );
}

export default function CustomerManagementPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [styleFilter, setStyleFilter] = useState("");
  const [consentFilter, setConsentFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [afterCareLang, setAfterCareLang] = useState<AfterCareLang>("tamil");
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Customer | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    location: "",
    style: "",
    snippet: "",
    firstVisit: "",
    amount: "",
  });

  function openEdit(c: Customer) {
    setSelectedCustomer(c);
    setEditForm({
      name: c.name,
      email: c.email,
      phone: c.phone,
      location: c.location,
      style: c.style,
      snippet: c.snippet,
      firstVisit: c.firstVisit,
      amount: String(c.amount ?? 0),
    });
  }

  async function handleSaveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedCustomer) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/customers/${selectedCustomer.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || "Failed to update customer");
      setCustomers((prev) =>
        prev.map((item) =>
          item.id === selectedCustomer.id
            ? {
                ...item,
                ...editForm,
                amount: Number(editForm.amount) || 0,
              }
            : item
        )
      );
      toast.success("Customer updated!");
      setSelectedCustomer(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    } finally {
      setSavingEdit(false);
    }
  }
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null
  );

  const loadCustomers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("q", search.trim());
      if (styleFilter) params.set("style", styleFilter);
      if (consentFilter) params.set("consent", consentFilter);
      if (dateFilter) params.set("fromDate", dateFilter);

      const res = await fetch(`/api/customers?${params.toString()}`);
      const data = (await res.json()) as {
        customers?: Customer[];
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || "Failed to load customers from MongoDB.");
        setCustomers([]);
      } else {
        setCustomers(data.customers || []);
      }
    } catch {
      setError("Network error while loading customers.");
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }, [search, styleFilter, consentFilter, dateFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadCustomers();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadCustomers]);

  function clearFilters() {
    setSearch("");
    setStyleFilter("");
    setConsentFilter("");
    setDateFilter("");
  }

  async function handleDelete(id: string) {
    try {
      const res = await fetch(`/api/customers/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setCustomers((prev) => prev.filter((c) => c.id !== id));
        if (selectedCustomer?.id === id) setSelectedCustomer(null);
        toast.success("Customer Removed", {
          description: "Record deleted from MongoDB.",
        });
      }
    } catch {
      // ignore
    }
  }

  return (
    <StudioShell>
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Context Header */}
        <header className="bg-surface border-b border-outline px-gutter-md lg:px-gutter-lg py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-gutter-md min-h-[72px]">
          <div>
            <p className="font-label text-label-sm uppercase text-on-surface-variant">
              IMPRESSIVE TATTOO STUDIOZ / CUSTOMER MANAGEMENT
            </p>
            <h1 className="font-headline text-headline-lg text-on-surface">
              Customer Management
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/customer-registration"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-surface hover:bg-surface-container-high text-on-surface border border-outline rounded-md transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span className="font-label text-label-lg">New Client</span>
            </Link>

            <Link
              href="/whatsapp-campaigns"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary rounded-md transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                campaign
              </span>
              <span className="font-label text-label-lg">
                Launch WhatsApp Blast
              </span>
            </Link>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 p-gutter-md lg:p-gutter-lg flex flex-col gap-gutter-md lg:gap-gutter-lg w-full">
          {/* Filter & Action Toolbar Card */}
          <section
            aria-label="Customer Search and Filters"
            className="relative z-20 anim-slide-right bg-surface border border-outline rounded-lg p-gutter-lg shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col gap-gutter-md"
          >
            {/* Row 1: Search + Actions */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-md">
              <label className="flex-1 min-w-0">
                <span className="sr-only">
                  Search by client name, ID, or WhatsApp number
                </span>
                <div className="relative flex items-center">
                  <span
                    className="material-symbols-outlined absolute left-3.5 text-on-surface-variant text-[18px] pointer-events-none"
                    aria-hidden="true"
                  >
                    search
                  </span>
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by client name, ID, or WhatsApp number..."
                    className="w-full pl-10 pr-4 py-2.5 bg-surface-container border border-outline rounded-md text-body-md text-on-surface placeholder:text-outline-variant focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-colors duration-state-change"
                  />
                </div>
              </label>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <Link
                  href="/customer-registration"
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary rounded-md transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    person_add
                  </span>
                  <span className="font-label text-label-lg whitespace-nowrap">
                    Register Customer
                  </span>
                </Link>
              </div>
            </div>

            {/* Row 2: Secondary Filter Bar */}
            <div className="pt-gutter-md border-t border-outline grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  Tattoo Style
                </span>
                <StudioSelect
                  value={styleFilter}
                  onChange={setStyleFilter}
                  ariaLabel="Tattoo Style"
                  options={[
                    { value: "", label: "All Tattoo Styles" },
                    { value: "Fine Line", label: "Fine Line" },
                    { value: "Japanese Irezumi", label: "Japanese Irezumi" },
                    { value: "Realism", label: "Realism" },
                    { value: "Blackwork", label: "Blackwork" },
                    { value: "Traditional", label: "Traditional" },
                    { value: "Minimalist", label: "Minimalist" },
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  After-Care Language
                </span>
                <StudioSelect
                  value={afterCareLang}
                  onChange={(val) => setAfterCareLang(val as AfterCareLang)}
                  ariaLabel="After-Care Language"
                  options={[
                    { value: "english", label: "English" },
                    { value: "kannada", label: "Kannada" },
                    { value: "telugu", label: "Telugu" },
                    { value: "tamil", label: "Tamil" },
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  From Date
                </span>
                <StudioDatePicker
                  value={dateFilter}
                  onChange={setDateFilter}
                  placeholder="Enter from date"
                  ariaLabel="From Date"
                />
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3">
                <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                  {loading
                    ? "Loading..."
                    : `${customers.length} ${
                        customers.length === 1 ? "client shown" : "clients shown"
                      }`}
                </span>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-transparent hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface border border-outline rounded-md transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    filter_alt_off
                  </span>
                  <span className="font-label text-label-lg whitespace-nowrap">
                    Clear Filters
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* Customer Directory Data Table */}
          <section
            aria-label="Customer Directory Table"
            className="anim-enter anim-delay-1 bg-surface border border-outline rounded-lg overflow-hidden shadow-[0_1px_2px_0_rgba(24,24,27,0.04)] flex flex-col"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead className="bg-surface-container border-b border-outline">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface-variant whitespace-nowrap">
                      Customer ID
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface whitespace-nowrap">
                      Name &amp; Email
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface-variant whitespace-nowrap">
                      WhatsApp Number
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface-variant whitespace-nowrap">
                      Location
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface-variant whitespace-nowrap">
                      Tattoo Preference
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface-variant whitespace-nowrap">
                      First Visit
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface-variant whitespace-nowrap">
                      Amount
                    </th>
                    <th scope="col" className="px-4 py-3 font-label text-label-sm uppercase text-on-surface-variant text-right whitespace-nowrap">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-gutter-lg py-10 text-center text-body-md text-on-surface-variant"
                      >
                        Loading customers from MongoDB...
                      </td>
                    </tr>
                  ) : customers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-gutter-lg py-10 text-center text-body-md text-on-surface-variant"
                      >
                        No matching customers found in MongoDB.
                      </td>
                    </tr>
                  ) : (
                    customers.map((c, idx) => (
                      <tr
                        key={c.id}
                        style={{ animationDelay: `${80 + idx * 40}ms` }}
                        className="anim-row hover:bg-surface-container transition-colors duration-state-change"
                      >
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="font-mono text-mono-md text-on-surface">
                            {c.code}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="font-body text-body-md text-on-surface capitalize">
                            {c.name}
                          </div>
                          <div className="font-label text-label-sm text-on-surface-variant">
                            {c.email}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="font-mono text-mono-md text-on-surface">
                            {c.phone}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="font-body text-body-md text-on-surface-variant capitalize">
                            {c.location}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-label text-label-sm bg-surface-container-high text-on-surface capitalize">
                            {c.style}
                          </span>
                          <div className="font-label text-label-sm text-on-surface-variant mt-1 capitalize">
                            {c.snippet}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="font-body text-body-md text-on-surface-variant tabular-nums">
                            {c.firstVisit}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="font-mono text-mono-md text-on-surface tabular-nums">
                            ₹{Number(c.amount || 0).toLocaleString("en-IN")}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <a
                              href={getAfterCareWhatsAppUrl(c.phone, afterCareLang)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Send after-care instructions to ${c.name}`}
                              title="Send After-Care Instructions on WhatsApp"
                              className="p-2 rounded-md hover:bg-success-soft text-success-text transition-colors duration-state-change"
                            >
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                chat
                              </span>
                            </a>
                            <button
                              type="button"
                              onClick={() => openEdit(c)}
                              aria-label={`Edit ${c.name}`}
                              title="Edit customer"
                              className="p-1.5 rounded-md hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition-colors duration-state-change"
                            >
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                edit
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(c)}
                              aria-label={`Delete ${c.name}`}
                              className="p-1.5 rounded-md hover:bg-primary-container text-on-surface-variant hover:text-on-primary-container transition-colors duration-state-change"
                            >
                              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                                delete
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <footer className="px-gutter-lg py-3.5 bg-surface-container border-t border-outline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="font-body text-body-md text-on-surface-variant tabular-nums">
                Showing{" "}
                <span className="text-on-surface font-label">
                  {customers.length}
                </span>{" "}
                records from MongoDB
              </p>
            </footer>
          </section>
        </div>
      </div>

      {/* Customer History Drawer Modal */}
      {selectedCustomer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-modal-title"
          className="fixed inset-0 z-50 flex justify-end bg-on-surface/25"
        >
          <div className="w-full max-w-md bg-surface border-l border-outline min-h-screen p-gutter-lg flex flex-col justify-between overflow-y-auto">
            <div className="flex flex-col gap-gutter-lg flex-1">
              <div className="flex items-start justify-between gap-4 border-b border-outline pb-4">
                <div>
                  <p className="font-mono text-mono-md text-primary">
                    {selectedCustomer.code}
                  </p>
                  <h2
                    id="history-modal-title"
                    className="font-headline text-headline-lg text-on-surface capitalize"
                  >
                    {selectedCustomer.name}
                  </h2>
                  <p className="font-body text-body-md text-on-surface-variant capitalize">
                    {selectedCustomer.phone} · {selectedCustomer.location}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCustomer(null)}
                  aria-label="Close customer history"
                  className="inline-flex items-center justify-center w-9 h-9 bg-surface hover:bg-surface-container-high text-on-surface border border-outline rounded-md"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <form onSubmit={handleSaveEdit} className="flex flex-col gap-3 flex-1">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">Full Name</span>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                    className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">Email</span>
                  <input
                    type="email"
                    value={editForm.email}
                    onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                    className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">WhatsApp Number</span>
                  <input
                    type="text"
                    required
                    value={editForm.phone}
                    onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                    className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">Location</span>
                  <input
                    type="text"
                    required
                    value={editForm.location}
                    onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))}
                    className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md text-on-surface"
                  />
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">Tattoo Style</span>
                    <input
                      type="text"
                      required
                      value={editForm.style}
                      onChange={(e) => setEditForm((f) => ({ ...f, style: e.target.value }))}
                      className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md text-on-surface"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-on-surface-variant uppercase">Amount (₹)</span>
                    <input
                      type="number"
                      required
                      min="0"
                      value={editForm.amount}
                      onChange={(e) => setEditForm((f) => ({ ...f, amount: e.target.value }))}
                      className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md text-on-surface"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">Design &amp; Placement</span>
                  <input
                    type="text"
                    value={editForm.snippet}
                    onChange={(e) => setEditForm((f) => ({ ...f, snippet: e.target.value }))}
                    className="w-full px-3 py-2 bg-surface-container border border-outline rounded-md text-body-md text-on-surface"
                  />
                </label>
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-on-surface-variant uppercase">First Visit Date</span>
                  <StudioDatePicker
                    value={editForm.firstVisit}
                    onChange={(val) => setEditForm((f) => ({ ...f, firstVisit: val }))}
                    required
                    placeholder="Select first visit date"
                    ariaLabel="First Visit Date"
                  />
                </div>
                <div className="flex items-center gap-2 pt-4 mt-auto border-t border-outline">
                  <button
                    type="button"
                    onClick={() => setSelectedCustomer(null)}
                    className="flex-1 px-4 py-2.5 rounded-md border border-outline bg-surface hover:bg-surface-container-high text-on-surface font-label text-label-md"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="flex-1 px-4 py-2.5 rounded-md bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary font-label text-label-md disabled:opacity-60"
                  >
                    {savingEdit ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 backdrop-blur-[2px] p-4"
        >
          <div className="w-full max-w-sm rounded-lg bg-surface border border-outline p-6 shadow-xl flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-warning-soft text-warning-text flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  delete
                </span>
              </div>
              <div>
                <h2
                  id="delete-dialog-title"
                  className="font-title text-title-md text-on-surface"
                >
                  Delete Customer
                </h2>
                <p className="font-body text-body-sm text-on-surface-variant">
                  Are you sure you want to delete <span className="font-semibold text-on-surface">{deleteTarget.name}</span>?
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-md border border-outline bg-surface hover:bg-surface-container-high text-on-surface font-label text-label-md transition-colors duration-state-change"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const id = deleteTarget.id;
                  setDeleteTarget(null);
                  void handleDelete(id);
                }}
                className="px-4 py-2 rounded-md bg-gradient-to-r from-primary to-primary-end hover:opacity-95 text-on-primary font-label text-label-md transition-colors duration-state-change"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </StudioShell>
  );
}
