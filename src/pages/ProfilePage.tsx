import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Loader2, Mail, MapPin, CalendarDays, Wallet, KeyRound } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/hooks/use-toast";
import { authService } from "@/services/authService";
import { USER_ENDPOINTS } from "@/config/api";

const ProfilePage: React.FC = () => {
  const [user, setUser] = useState<any>(null);
  const [form, setForm] = useState({ fullName: "", phoneNumber: "", bio: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    document.title = "My Account - Account Hub";
    authService.verifyUser().then((u) => {
      if (!u?.id) return;
      setUser(u);
      setForm({ fullName: u.fullName || "", phoneNumber: u.phoneNumber || "", bio: u.bio || "" });
    });
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      toast({ variant: "destructive", title: "Full name required", description: "Please enter your name." });
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(USER_ENDPOINTS.UPDATE(user.id), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not save your changes.");
      setUser({ ...user, ...form });
      toast({ variant: "success", title: "Profile updated", description: "Your changes have been saved." });
    } catch (err: any) {
      toast({ variant: "destructive", title: "Update failed", description: err.message });
    } finally {
      setSaving(false);
    }
  };

  const initials = (user?.fullName || user?.email || "?")
    .split(/\s+/).map((w: string) => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-3xl">
        <h1 className="text-2xl font-bold text-gray-900">My Account</h1>
        <p className="text-gray-500 mb-6">Manage your personal details.</p>

        {!user ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-gray-400" /></div>
        ) : (
          <div className="space-y-6">
            <section className="bg-white rounded-xl border p-6 flex flex-col sm:flex-row gap-6 sm:items-center">
              <div className="h-16 w-16 rounded-full bg-brand-900 text-white flex items-center justify-center text-xl font-semibold shrink-0">
                {initials}
              </div>
              <div className="min-w-0 flex-1 space-y-1.5 text-sm text-gray-600">
                <p className="text-lg font-semibold text-gray-900 truncate">{user.fullName || "Unnamed user"}</p>
                <p className="flex items-center gap-2 break-all"><Mail className="h-4 w-4 shrink-0" />{user.email}</p>
                {user.country && <p className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" />{user.country}</p>}
                {user.created_at && (
                  <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 shrink-0" />
                    Member since {new Date(user.created_at).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</p>
                )}
              </div>
              <Link to="/wallet" className="rounded-lg bg-gray-50 border px-4 py-3 text-center hover:bg-gray-100">
                <p className="text-xs text-gray-500 flex items-center gap-1 justify-center"><Wallet className="h-3.5 w-3.5" />Wallet</p>
                <p className="text-lg font-semibold text-brand-900">${Number(user.wallet_balance || 0).toFixed(2)}</p>
              </Link>
            </section>

            <form onSubmit={save} className="bg-white rounded-xl border p-6 space-y-4">
              <h2 className="font-semibold text-gray-900">Personal details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">Full name</Label>
                  <Input id="fullName" value={form.fullName} maxLength={255}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="phone">Phone number</Label>
                  <Input id="phone" value={form.phoneNumber} maxLength={20}
                    onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" value={user.email} disabled />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" value={user.country || ""} disabled />
                  <p className="text-xs text-gray-500">Contact support to change your country.</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="bio">About you <span className="text-gray-400 font-normal">(optional)</span></Label>
                <Textarea id="bio" rows={3} value={form.bio} maxLength={1000}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })} />
              </div>
              <div className="flex justify-end">
                <Button type="submit" disabled={saving} className="bg-brand-900 hover:bg-brand-800">
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Save changes
                </Button>
              </div>
            </form>

            <section className="bg-white rounded-xl border p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-gray-900 flex items-center gap-2"><KeyRound className="h-4 w-4" />Password</h2>
                <p className="text-sm text-gray-500">We'll email you a code to set a new password.</p>
              </div>
              <Link to="/forgot-password"><Button variant="outline">Change password</Button></Link>
            </section>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ProfilePage;
