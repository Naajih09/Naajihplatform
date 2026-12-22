import { useCallback, useEffect, useState } from "react";
import api from "../utils/api";
import { format } from "date-fns";

type EarlyAccessUser = {
  id: string;
  email: string;
  role: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  location: string | null;
  organization: string | null;
  focus: string | null;
  goal: string | null;
  earlyAccessSubmittedAt: string | null;
  waitlistNotifiedAt: string | null;
  createdAt: string;
};

const ROLE_OPTIONS = [
  { value: "", label: "All roles" },
  { value: "ENTREPRENEUR", label: "Entrepreneurs" },
  { value: "INVESTOR", label: "Investors" },
  { value: "ASPIRING_BUSINESS_OWNER", label: "Aspiring founders" },
];

const roleLabel = (role: string) =>
  role
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());

const EarlyAccessUsers = () => {
  const [items, setItems] = useState<EarlyAccessUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (role) params.set("role", role);
      const query = params.toString();
      const res = await api.get(
        `/users/admin/waitlist${query ? `?${query}` : ""}`,
      );
      setItems(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, role]);

  useEffect(() => {
    const timer = setTimeout(() => void load(), 300);
    return () => clearTimeout(timer);
  }, [load]);

  const markNotified = async (id: string) => {
    try {
      await api.patch(`/users/admin/waitlist/${id}/notify`);
      setItems((current) =>
        current.map((item) =>
          item.id === id
            ? { ...item, waitlistNotifiedAt: new Date().toISOString() }
            : item,
        ),
      );
    } catch (err) {
      console.error(err);
      alert("Failed to mark user as notified");
    }
  };

  const exportCsv = () => {
    const header = [
      "Name",
      "Email",
      "Role",
      "Phone",
      "Location",
      "Business/Organisation",
      "Focus",
      "Goal",
      "Details submitted",
      "Signed up",
      "Notified",
    ];
    const escape = (value: string | null) =>
      `"${(value ?? "").replace(/"/g, '""')}"`;
    const rows = items.map((item) =>
      [
        escape([item.firstName, item.lastName].filter(Boolean).join(" ")),
        escape(item.email),
        escape(item.role),
        escape(item.phone),
        escape(item.location),
        escape(item.organization),
        escape(item.focus),
        escape(item.goal),
        escape(item.earlyAccessSubmittedAt),
        escape(item.createdAt),
        escape(item.waitlistNotifiedAt ? "Yes" : "No"),
      ].join(","),
    );
    const blob = new Blob([[header.join(","), ...rows].join("\n")], {
      type: "text/csv",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "naajihbiz-early-access-users.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const counts = {
    total: items.length,
    entrepreneurs: items.filter((i) => i.role === "ENTREPRENEUR").length,
    investors: items.filter((i) => i.role === "INVESTOR").length,
    aspirants: items.filter((i) => i.role === "ASPIRING_BUSINESS_OWNER").length,
    withDetails: items.filter((i) => i.earlyAccessSubmittedAt).length,
  };

  return (
    <div className="p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold">Early Access Users</h2>
          <p className="text-sm text-slate-500">
            Everyone who signed up and chose a role, with the details they saved
            on the Early Access page.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportCsv}
            className="px-3 py-2 admin-button-secondary"
          >
            Export CSV
          </button>
          <button
            onClick={() => void load()}
            className="px-3 py-2 admin-button-secondary"
          >
            Refresh
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-sm">
        <span className="rounded-full border px-3 py-1">
          Total: {counts.total}
        </span>
        <span className="rounded-full border px-3 py-1">
          Entrepreneurs: {counts.entrepreneurs}
        </span>
        <span className="rounded-full border px-3 py-1">
          Investors: {counts.investors}
        </span>
        <span className="rounded-full border px-3 py-1">
          Aspiring founders: {counts.aspirants}
        </span>
        <span className="rounded-full border px-3 py-1">
          Details submitted: {counts.withDetails}
        </span>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, business, location…"
          className="min-w-64 rounded-lg border px-3 py-2 text-sm"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="rounded-lg border px-3 py-2 text-sm"
        >
          {ROLE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full table-auto border-collapse text-sm">
          <thead>
            <tr className="text-left">
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Email</th>
              <th className="px-3 py-2">Role</th>
              <th className="px-3 py-2">Phone</th>
              <th className="px-3 py-2">Location</th>
              <th className="px-3 py-2">Business / Organisation</th>
              <th className="px-3 py-2">Focus</th>
              <th className="px-3 py-2">Looking for</th>
              <th className="px-3 py-2">Signed Up</th>
              <th className="px-3 py-2">Status</th>
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-t align-top">
                <td className="px-3 py-2 font-medium">
                  {[item.firstName, item.lastName].filter(Boolean).join(" ") ||
                    "—"}
                </td>
                <td className="px-3 py-2">{item.email}</td>
                <td className="px-3 py-2">{roleLabel(item.role)}</td>
                <td className="px-3 py-2">{item.phone || "—"}</td>
                <td className="px-3 py-2">{item.location || "—"}</td>
                <td className="px-3 py-2">{item.organization || "—"}</td>
                <td className="px-3 py-2">{item.focus || "—"}</td>
                <td className="max-w-56 px-3 py-2">{item.goal || "—"}</td>
                <td className="px-3 py-2">
                  {item.createdAt
                    ? format(new Date(item.createdAt), "yyyy-MM-dd")
                    : ""}
                </td>
                <td className="px-3 py-2">
                  {item.waitlistNotifiedAt
                    ? "Notified"
                    : item.earlyAccessSubmittedAt
                      ? "Details saved"
                      : "Awaiting details"}
                </td>
                <td className="px-3 py-2">
                  {!item.waitlistNotifiedAt && (
                    <button
                      onClick={() => void markNotified(item.id)}
                      className="px-3 py-1 admin-button-secondary"
                    >
                      Mark Notified
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="mt-4">Loading...</div>}
        {!loading && items.length === 0 && (
          <div className="mt-4">No early access users yet.</div>
        )}
      </div>
    </div>
  );
};

export default EarlyAccessUsers;
