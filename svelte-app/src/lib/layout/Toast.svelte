<script lang="ts">
  import { dismissToast, notifications } from '../services/notifications.svelte';
</script>

<div class="toast-container" aria-live="polite">
  {#each notifications.toasts as toast (toast.id)}
    <div class="toast toast-{toast.type}" role="status">
      <span class="toast-message">{toast.message}</span>
      <button type="button" class="toast-close" aria-label="Dismiss" onclick={() => dismissToast(toast.id)}>×</button>
    </div>
  {/each}
</div>
