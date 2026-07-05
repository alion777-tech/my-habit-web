import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";

import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Dream-Habit | 最強の習慣化・目標達成アプリ",
  description: "Dream-Habitは、三日坊主を卒業し、理想の生活を習慣化するための目標達成支援ツールです。無料で簡単に日々の習慣を記録・管理できます。",
  verification: {
    google: "BAZtlQapgxHdCsRwYb8o2H_viq-xofcWBuISEZOlpxM", // ←これを追加！
  },
  manifest: "/manifest.json",
  themeColor: "#4f46e5",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Dream-Habit",
  },
};



export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  // Ensure that the incoming `locale` is valid
  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  // Providing all messages to the client
  // side is the easiest way to get started
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        style={{ position: "relative" }}
      >
        <NextIntlClientProvider messages={messages}>

          {children}
        </NextIntlClientProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').then(function(registration) {
                    console.log('ServiceWorker registration successful with scope: ', registration.scope);
                    console.groupCollapsed('[PointTitleFlow] service worker/cache status');
                    console.log('debugVersion', 'pwa-debug-2026-07-05-1');
                    console.log('controller.scriptURL', navigator.serviceWorker.controller && navigator.serviceWorker.controller.scriptURL);
                    console.log('registration.scope', registration.scope);
                    console.log('registration.installing.scriptURL', registration.installing && registration.installing.scriptURL);
                    console.log('registration.waiting.scriptURL', registration.waiting && registration.waiting.scriptURL);
                    console.log('registration.active.scriptURL', registration.active && registration.active.scriptURL);
                    if (window.caches && caches.keys) {
                      caches.keys().then(function(keys) {
                        console.log('[PointTitleFlow] cacheStorage.keys', keys);
                      }).catch(function(error) {
                        console.log('[PointTitleFlow] cacheStorage.keys error', error);
                      });
                    } else {
                      console.log('cacheStorage.keys', 'unavailable');
                    }
                    console.groupEnd();
                    
                    // Listen for updates
                    registration.addEventListener('updatefound', () => {
                      const newWorker = registration.installing;
                      if (newWorker) {
                        newWorker.addEventListener('statechange', () => {
                          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            // New version available!
                            console.log('New content is available; please refresh.');
                          }
                        });
                      }
                    });
                  }, function(err) {
                    console.log('ServiceWorker registration failed: ', err);
                  });
                });

                // Refresh when the new service worker takes over
                let refreshing = false;
                navigator.serviceWorker.addEventListener('controllerchange', () => {
                  if (refreshing) return;
                  refreshing = true;
                  window.location.reload();
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
