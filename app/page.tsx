"use client";

import Link from "next/link";
import { useAuth } from "./contexts/AuthContext";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "./components/ui/button";
import { HeroGeometric } from "./components/ui/shape-landing-hero";
import { Card, CardContent } from "./components/ui/card";
const Footer = () => (
  <footer className="mt-12 border-t border-gray-200 bg-white">
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <p className="text-center text-sm text-gray-500">
        © {new Date().getFullYear()} Recipe Sharing Platform. All rights reserved.
      </p>
    </div>
  </footer>
);

export default function Home() {
  const { user } = useAuth();
  const router = useRouter();
  const enableAltHero = process.env.NEXT_PUBLIC_ENABLE_GEOMETRIC_HERO === 'true';

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-[#FFF9F3] via-[#FEF6EB] to-[#FFF2E0]">
      {/* Animated gradient blobs */}
      <motion.div
        className="pointer-events-none absolute -top-32 -left-32 h-96 w-96 rounded-full bg-orange-200/40 blur-3xl"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 0.6, scale: 1 }}
        transition={{ duration: 1.8 }}
      />
      <motion.div
        className="pointer-events-none absolute bottom-0 right-0 h-[28rem] w-[28rem] rounded-full bg-amber-200/30 blur-3xl"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 0.5, scale: 1 }}
        transition={{ duration: 2.2 }}
      />
      {enableAltHero && (
        <div className="mb-12">
          <HeroGeometric
            badge="RecipeShare"
            title1="Elevate Your"
            title2="Culinary Vision"
            description="Discover, cook, and share inspiring recipes enriched by a vibrant community."
          />
        </div>
      )}
      <main className="mx-auto w-full max-w-7xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
        <motion.section
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col items-center text-center"
        >
          <motion.h1
            className="bg-gradient-to-r from-orange-600 via-amber-600 to-orange-500 bg-clip-text text-transparent text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl"
            layout
          >
            Discover & Share Exquisite Recipes
          </motion.h1>
          <p className="mt-6 max-w-3xl text-lg leading-relaxed text-gray-600">
            A premium home for passionate cooks. Craft stunning recipe cards, discuss techniques, and build your personal gourmet collection.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
            {!user ? (
              <>
                <Link href="/auth/signup">
                  <Button size="lg" variant="primary" className="px-10">Start Creating</Button>
                </Link>
                <Link href="/auth/signin">
                  <Button size="lg" variant="outline" className="px-10">Sign In</Button>
                </Link>
              </>
            ) : (
              <>
                <Button size="lg" variant="primary" className="px-10" onClick={() => router.push('/dashboard')}>Go to Dashboard</Button>
                <Button size="lg" variant="outline" className="px-10" onClick={() => router.push('/dashboard/new-recipe')}>Create a Recipe</Button>
              </>
            )}
          </div>
        </motion.section>

        {/* Feature tease cards */}
        <motion.div
          className="mt-20 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          initial="hidden"
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
        >
          {[
            { title: 'Craft Beautiful Recipes', desc: 'Rich formatting, tags, time, difficulty & more.' },
            { title: 'Engage & Discuss', desc: 'Comments & favorites help your best dishes shine.' },
            { title: 'Search & Discover', desc: 'Powerful filtering across tags, difficulty & category.' },
          ].map((f) => (
            <motion.div key={f.title} variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } }}>
              <Card className="group h-full bg-white/50 backdrop-blur-lg transition hover:bg-white">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-800 group-hover:text-orange-600 transition-colors">{f.title}</h3>
                  <p className="mt-2 text-sm text-gray-600 leading-relaxed">{f.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </main>
      <Footer />
    </div>
  );
}
