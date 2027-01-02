export async function copyPractitionerContact(text: string, type: 'email' | 'phone', event: Event): Promise<void> {
  event.stopPropagation();
  event.preventDefault();
  if (!text) return;

  try {
    await navigator.clipboard.writeText(text);
  } catch {
    window.prompt(`Copy this ${type} manually`, text);
  }
}
