"use client";
import { Heart, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@features/auth/AuthProvider";

export default function Footer() {
  const { logout } = useAuth();
  const router = useRouter();
  const onClick = () => {
    logout();
    router.push("/");
  };

  return (
    <footer className="bg-gray-900 text-white py-12 px-6 mt-20">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="text-2xl font-bold mb-4">StudySprint</div>
            <p className="text-gray-400">
              Supporting ADHD students on their journey to academic success.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Features</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <a
                  href="/BTSPackage"
                  className="hover:text-white transition-colors"
                >
                  Back-to-School Package
                </a>
              </li>
              <li>
                <a
                  href="/TaskBreakdown"
                  className="hover:text-white transition-colors"
                >
                  Study Sprint Sessions
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <p
                  onClick={onClick}
                  className="hover:text-white transition-colors"
                >
                  Logout
                </p>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 mb-4 md:mb-0">
            © 2025 StudySprint. Made with{" "}
            <Heart className="inline w-4 h-4 text-orange-500 mx-1" />
            for ADHD students everywhere.
          </p>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-400" />
            <span className="text-gray-400">
              Join thousands of successful students
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
