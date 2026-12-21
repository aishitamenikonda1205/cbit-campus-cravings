import { Link, useNavigate, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { campuses } from "@/data/campuses";
import { toast } from "sonner";

export function SignupPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [campusId, setCampusId] = useState("cbit");
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);

    const campus = campuses.find((c) => c.id === campusId);

    if (!campus) {
      toast.error("Please select a valid campus.");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          phone,
          campus_id: campus.supabaseId,
        },
      },
    });

    setLoading(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    toast.success("Registration successful! Check your email if confirmation is required.");
    navigate({ to: "/login" });
  }

  return (
    <main className="min-h-[75vh] flex items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border bg-card p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-foreground">Join CampusCircle</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create your student account and start ordering together.
        </p>

        <form onSubmit={handleSignup} className="mt-7 space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Full name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-3" placeholder="Your name" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-3" placeholder="you@example.com" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Password</label>
            <input required minLength={6} type="password" value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-3" placeholder="At least 6 characters" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Phone number</label>
            <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-3" placeholder="Your phone number" />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Select your campus</label>
            <select value={campusId} onChange={(e) => setCampusId(e.target.value)}
              className="w-full rounded-lg border bg-background px-3 py-3">
              {campuses.map((campus) => (
                <option key={campus.id} value={campus.id}>{campus.name}</option>
              ))}
            </select>
          </div>

          <button disabled={loading} type="submit"
            className="w-full rounded-lg bg-primary py-3 font-semibold text-primary-foreground disabled:opacity-50">
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted-foreground">
          Already registered? <Link to="/login" className="font-semibold text-primary">Log in</Link>
        </p>
      </div>
    </main>
  );
}

export const Route = createFileRoute("/signup")({
  component: SignupPage,
});
