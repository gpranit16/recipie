import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 bg-white mt-auto">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-amber-500">
                <span className="text-sm font-bold text-white">R</span>
              </div>
              <span className="font-bold text-gray-900">RecipeShare</span>
            </div>
            <p className="text-sm text-gray-600">
              Discover and share amazing recipes with a community of passionate home cooks.
            </p>
          </div>
          <div>
            <h3 className="mb-4 font-semibold text-gray-900">Explore</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/recipes/search" className="hover:text-orange-600 transition-colors">Search Recipes</Link>
              </li>
              <li>
                <Link href="/recipes/search" className="hover:text-orange-600 transition-colors">Popular</Link>
              </li>
              <li>
                <Link href="/recipes/search" className="hover:text-orange-600 transition-colors">Trending</Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 font-semibold text-gray-900">Community</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/about" className="hover:text-orange-600 transition-colors">About</Link>
              </li>
              <li>
                <a href="#" className="hover:text-orange-600 transition-colors">Guidelines</a>
              </li>
              <li>
                <a href="#" className="hover:text-orange-600 transition-colors">Contact</a>
              </li>
              <li>
                <a href="#" className="hover:text-orange-600 transition-colors">Support</a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 font-semibold text-gray-900">Get Started</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>
                <Link href="/auth/signup" className="hover:text-orange-600 transition-colors">Sign Up</Link>
              </li>
              <li>
                <Link href="/auth/signin" className="hover:text-orange-600 transition-colors">Sign In</Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-orange-600 transition-colors">Dashboard</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t border-gray-200 pt-8 text-center text-sm text-gray-600">
          <p>&copy; 2024 RecipeShare. Built by Pranit Gupta.</p>
        </div>
      </div>
    </footer>
  );
}
