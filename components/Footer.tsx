import Link from "next/link";
import { GraduationCap } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-border/60 bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-heading text-lg font-bold text-primary"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <GraduationCap className="h-4 w-4" />
              </div>
              CampusCompass
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Discover, compare, and choose the perfect college for your future.
              Trusted by thousands of students across India.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-heading font-semibold text-sm mb-3">
              Explore
            </h3>
            <ul className="space-y-2">
              {[
                { href: "/colleges", label: "All Colleges" },
                { href: "/colleges?type=government", label: "Government Colleges" },
                { href: "/colleges?type=private", label: "Private Colleges" },
                { href: "/compare", label: "Compare Colleges" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* For Colleges */}
          <div>
            <h3 className="font-heading font-semibold text-sm mb-3">
              For Colleges
            </h3>
            <ul className="space-y-2">
              {[
                { href: "/register-college", label: "List Your College" },
                { href: "/login", label: "College Admin Login" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-heading font-semibold text-sm mb-3">
              Legal
            </h3>
            <ul className="space-y-2">
              {[
                { href: "#", label: "Privacy Policy" },
                { href: "#", label: "Terms of Service" },
                { href: "#", label: "Contact Us" },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-border/60 pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} CampusCompass. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
