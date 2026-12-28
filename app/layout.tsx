import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
// @ts-ignore
import './globals.css';

const inter = Inter({
	subsets: ['latin'],
	variable: '--font-inter',
});

const jetbrainsMono = JetBrains_Mono({
	subsets: ['latin'],
	variable: '--font-mono',
	weight: ['300', '400', '500'],
});

const description =
	'Peter Yungman is a computer science student at the University of Florida. Projects, work experience and a few blog posts.';

export const metadata: Metadata = {
	metadataBase: new URL('https://peteryungman.com'),
	title: 'Peter Yungman',
	description,
	openGraph: { title: 'Peter Yungman', description, url: '/', siteName: 'Peter Yungman', locale: 'en_US', type: 'website' },
	twitter: { card: 'summary_large_image', title: 'Peter Yungman', description },
	icons: { icon: '/favicon.png' },
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en">
			<body className={`${inter.variable} ${jetbrainsMono.variable} antialiased`}>{children}</body>
		</html>
	);
}
