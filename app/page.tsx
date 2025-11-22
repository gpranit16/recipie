"use client";

import Link from "next/link";
import Navigation from "./components/Navigation";
import { useAuth } from "./contexts/AuthContext";
import { useRouter } from "next/navigation";
import Footer from "./components/Footer";

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50">
      {/* Navigation Bar */}
      <Navigation />

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <div className="text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl md:text-6xl lg:text-7xl">
            Discover Amazing
            <span className="bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
              {" "}Recipes
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600 sm:text-xl">
            Share your culinary creations and explore thousands of recipes from home cooks around the world
          </p>

          {/* CTA Buttons */}
          {!user ? (
            <div className="mx-auto mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/auth/signup"
                className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-8 py-4 text-lg font-semibold text-white shadow-md transition-all hover:shadow-lg hover:scale-105"
              >
                Start Creating
              </Link>
              <Link
                href="/auth/signin"
                className="rounded-xl border-2 border-orange-500 bg-white px-8 py-4 text-lg font-semibold text-orange-600 transition-all hover:bg-orange-50"
              >
                Sign In
              </Link>
            </div>
          ) : (
            <div className="mx-auto mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <button
                onClick={() => router.push('/dashboard')}
                className="rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-8 py-4 text-lg font-semibold text-white shadow-md transition-all hover:shadow-lg hover:scale-105"
              >
                Go to Dashboard
              </button>
              <button
                onClick={() => router.push('/dashboard/new-recipe')}
                className="rounded-xl border-2 border-orange-500 bg-white px-8 py-4 text-lg font-semibold text-orange-600 transition-all hover:bg-orange-50"
              >
                Create a Recipe
              </button>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
