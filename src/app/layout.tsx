import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import AuthProvider from "@/components/AuthProvider";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
	title: "汉字练习 — HanziPractice",
	description: "Изучайте и тренируйте китайские иероглифы в интерактивном формате",
	manifest: "/manifest.json",
	appleWebApp: {
		capable: true,
		statusBarStyle: "black-translucent",
		title: "汉字",
	},
	other: {
		"mobile-web-app-capable": "yes",
	},
};

export const viewport: Viewport = {
	width: "device-width",
	initialScale: 1,
	maximumScale: 1,
	userScalable: false,
	themeColor: "#7c3aed",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="ru" className={inter.variable}>
			<head>
				<link rel="preconnect" href="https://fonts.googleapis.com" />
			</head>
			<body>
				<AuthProvider>
					<main>{children}</main>
					<BottomNav />
				</AuthProvider>
			</body>
		</html>
	);
}
