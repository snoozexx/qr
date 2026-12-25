<script lang="ts">
	const currentYear = new Date().getFullYear();
</script>

<footer class="border-t border-border bg-background mt-auto">
	<div
		class="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-muted-foreground"
	>
		<p>© {currentYear} Rodhi Firmansyah Akhmad - RoCa</p>
		<div class="flex items-center gap-4">
			<a href="/generator" class="hover:text-foreground transition-colors">Generator</a>
			<a href="https://snoozex.my.id" class="hover:text-foreground transition-colors">
				snoozex.my.id
			</a>
		</div>
	</div>
</footer>
