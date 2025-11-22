"use client";

import Navigation from "../components/Navigation";
import Footer from "../components/Footer";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 flex flex-col">
      <Navigation />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 flex-1">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 mb-6">About RecipeShare</h1>
        <p className="text-lg text-gray-700 leading-relaxed max-w-3xl mb-8">
          RecipeShare is a modern platform built for home cooks who love creating, sharing, and discovering delicious food.
          Whether you're documenting a cherished family dish or exploring new culinary ideas, our goal is to make that process
          fast, friendly, and community-driven.
        </p>
        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Current Features</h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>Create rich recipes with titles, summaries, ingredients, steps, difficulty, category, and cooking time.</li>
            <li>Tag recipes for better organization and discovery.</li>
            <li>Favorite recipes to save them to your personal collection.</li>
            <li>Comment on recipes to share tips, feedback, and encouragement.</li>
            <li>Search with flexible filters (difficulty, category, tags, time, keyword matching).</li>
            <li>View detailed recipe pages with live favorite counts and discussion.</li>
          </ul>
        </section>
        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Coming Soon</h2>
          <ul className="list-disc pl-6 space-y-2 text-gray-700">
            <li>Image uploads with Supabase Storage integration.</li>
            <li>Improved type safety and removal of temporary casts.</li>
            <li>Enhanced search relevance and sorting (popularity, recency).</li>
            <li>Public / draft modes with sharing controls.</li>
            <li>Profile customization and extended community guidelines.</li>
          </ul>
        </section>
        <section className="mb-10">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Why It Was Built</h2>
          <p className="text-gray-700 leading-relaxed max-w-3xl">
            Great food brings people together. RecipeShare was built to lower barriers for sharing inspiration and encourage
            learning through collaboration. We focus on simplicity, performance, and a foundation that can grow into a vibrant
            cooking community.
          </p>
        </section>
        <section>
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">Acknowledgment</h2>
          <p className="text-gray-700 leading-relaxed max-w-3xl">
            Built with Next.js, Supabase, and a love for clean, approachable UX. Crafted by <span className="font-semibold">Pranit Gupta</span>.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
