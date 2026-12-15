const message = document.getElementById("message");

try {
	const res = await fetch("/api/hello");
	if (!res.ok) throw new Error(`HTTP ${res.status}`);
	const { content } = await res.json();
	message.textContent = content;
} catch (e) {
	message.textContent = `Error: ${e.message}`;
}
