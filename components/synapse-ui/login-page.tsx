"use client";

import * as React from "react";
import { Button } from "@/components/synapse-ui/button";
import { Input } from "@/components/synapse-ui/input";
import { Label } from "@/components/synapse-ui/label";
import { Separator } from "@/components/synapse-ui/separator";
import { Spinner } from "@/components/synapse-ui/spinner";
import { Spotlight } from "@/components/synapse-ui/spotlight";

export default function LoginPage() {
  const [loading, setLoading] = React.useState(false);

  return (
    <div className="bg-background grid min-h-svh lg:grid-cols-2">
      <div className="flex items-center justify-center px-6 py-12">
        <form
          className="w-full max-w-sm"
          onSubmit={(e) => {
            e.preventDefault();
            setLoading(true);
            window.setTimeout(() => setLoading(false), 1500);
          }}
        >
          <div className="flex items-center gap-2 font-semibold">
            <span className="bg-foreground size-6 rounded-md" /> Acme
          </div>
          <h1 className="mt-10 text-2xl font-semibold tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground mt-2 text-sm">Sign in to your account to continue.</p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <Button variant="outline" type="button">
              GitHub
            </Button>
            <Button variant="outline" type="button">
              Google
            </Button>
          </div>
          <div className="text-muted-foreground my-6 flex items-center gap-3 text-xs">
            <Separator className="flex-1" /> or <Separator className="flex-1" />
          </div>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="login-email">Email</Label>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@company.com"
              />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <a href="#" className="text-muted-foreground hover:text-foreground text-xs">
                  Forgot password?
                </a>
              </div>
              <Input id="login-password" type="password" autoComplete="current-password" required />
            </div>
            <Button type="submit" className="mt-2 w-full" disabled={loading}>
              {loading && <Spinner data-icon="inline-start" />}
              Sign in
            </Button>
          </div>
          <p className="text-muted-foreground mt-6 text-center text-sm">
            No account?{" "}
            <a href="#" className="text-foreground font-medium underline underline-offset-4">
              Sign up
            </a>
          </p>
        </form>
      </div>
      <div className="border-border bg-surface-1 relative hidden overflow-hidden border-l lg:block">
        <Spotlight className="-top-20 left-10" />
        <div className="absolute inset-x-12 bottom-12">
          <blockquote className="text-xl leading-relaxed font-medium tracking-tight">
            “This placeholder quote is here so you remember to add a real testimonial.”
          </blockquote>
          <p className="text-muted-foreground mt-4 text-sm">Placeholder Name, Example Co</p>
        </div>
      </div>
    </div>
  );
}
