import { QueryClientProvider } from '@tanstack/react-query';
import { Provider as ReduxProvider } from 'react-redux';
import {
	isRouteErrorResponse,
	Links,
	Meta,
	Outlet,
	Scripts,
	ScrollRestoration,
} from 'react-router';
import { Toaster } from 'sonner';

import { queryClient } from '~/lib/query-client';
import { store } from '~/store';
import type { Route } from './+types/root';
import './app.css';

export const links: Route.LinksFunction = () => [
	{ rel: 'preconnect', href: 'https://fonts.googleapis.com' },
	{
		rel: 'preconnect',
		href: 'https://fonts.gstatic.com',
		crossOrigin: 'anonymous',
	},
	{
		rel: 'stylesheet',
		href: 'https://fonts.googleapis.com/css2?family=Inter:ital,opsz,wght@0,14..32,100..900;1,14..32,100..900&display=swap',
	},
];

export function Layout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="vi">
			<head>
				<meta charSet="utf-8" />
				<meta name="viewport" content="width=device-width, initial-scale=1" />
				<Meta />
				<Links />
			</head>
			<body>
				{children}
				<ScrollRestoration />
				<Scripts />
			</body>
		</html>
	);
}

export default function App() {
	return (
		<ReduxProvider store={store}>
			<QueryClientProvider client={queryClient}>
				<Outlet />
				<Toaster richColors position="top-right" />
			</QueryClientProvider>
		</ReduxProvider>
	);
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
	let message = 'Oops!';
	let details = 'An unexpected error occurred.';
	let stack: string | undefined;

	if (isRouteErrorResponse(error)) {
		message = error.status === 404 ? '404' : 'Error';
		details =
			(typeof error.data === 'string' && error.data) ||
			error.statusText ||
			(error.status === 404
				? 'The requested page could not be found.'
				: details);
	} else if (import.meta.env.DEV && error && error instanceof Error) {
		details = error.message;
		stack = error.stack;
	}

	return (
		<main className="min-h-screen flex items-center justify-center p-4">
			<div className="flex flex-col items-center text-center gap-4 max-w-md">
				<h1 className="text-2xl font-semibold">{message}</h1>
				<p className="text-muted-foreground">{details}</p>
				{stack && (
					<pre className="w-full p-4 overflow-x-auto rounded-md bg-muted text-left text-xs">
						<code>{stack}</code>
					</pre>
				)}
			</div>
		</main>
	);
}

// ---------------------------------------------------------------------------
// Hydrate Fallback: Show loading while hydrating the app on the client side
// ---------------------------------------------------------------------------
export function HydrateFallback() {
	return (
		<div className="min-h-screen flex items-center justify-center">
			<div className="flex flex-col items-center gap-3">
				<div
					className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin"
					role="status"
					aria-label="Đang tải"
				/>
				<p className="text-sm text-muted-foreground">Đang tải...</p>
			</div>
		</div>
	);
}
