import { Link } from "@tanstack/react-router";
import { Button } from "./ui/button";

export default function Header({
	user,
}: {
	user: { id: string | undefined; email: string | undefined } | null;
}) {
	return (
		<header className="p-4 flex justify-between items-center bg-gray-100 text-text shadow-lg">
			<nav>
				<Link to="/">Home</Link>
			</nav>
			<div>
				{!user ? (
					<form action="/api/auth/login" method="GET">
						<Button>Login</Button>
					</form>
				) : (
					<form action="/api/auth/logout" method="POST">
						<Button type="submit">Logout</Button>
					</form>
				)}
			</div>
		</header>
	);
}
