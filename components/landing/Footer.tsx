"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8 }}
      className="bg-white border-t border-neutral-200 pt-16 pb-8"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="md:col-span-1">
            <Link
              href="#"
              className="text-2xl font-semibold tracking-tighter flex items-center gap-1 mb-6"
            >
              mira<span className="text-neutral-400">.ai</span>
            </Link>
            <p className="text-sm text-neutral-500 leading-relaxed mb-6">
              The intelligent platform that empowers care teams to connect &
              grow.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-neutral-900 mb-4">Platform</h4>
            <ul className="space-y-3 text-sm text-neutral-500">
              <li>
                <Link
                  href="#"
                  className="hover:text-neutral-900 transition-colors"
                >
                  Features
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="hover:text-neutral-900 transition-colors"
                >
                  Pricing
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="hover:text-neutral-900 transition-colors"
                >
                  Integrations
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-neutral-900 mb-4">Company</h4>
            <ul className="space-y-3 text-sm text-neutral-500">
              <li>
                <Link
                  href="#"
                  className="hover:text-neutral-900 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="hover:text-neutral-900 transition-colors"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="hover:text-neutral-900 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-neutral-900 mb-4">Contact</h4>
            <p className="text-sm text-neutral-500 mb-2">Powered By MiraAI</p>
            <a
              href="mailto:hello@mira.ai"
              className="text-sm text-neutral-900 hover:text-bio-500 font-medium transition-colors"
            >
              hello@mira.ai
            </a>
          </div>
        </div>

        <div className="border-t border-neutral-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-neutral-400">
          <p>© {new Date().getFullYear()} MiraAI All rights reserved.</p>
          <div className="flex gap-6">
            <span>Designed for Care</span>
            <span>Built for the World</span>
          </div>
        </div>
      </div>
    </motion.footer>
  );
}
