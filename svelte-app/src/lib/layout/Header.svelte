<script lang="ts">
  import { config } from '../config';
  import { formatDate } from '../format';

  let { onmenutoggle }: { onmenutoggle?: () => void } = $props();

  const initials = config.currentUser
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase();
</script>

<header class="header">
  <button type="button" class="menu-btn" aria-label="Toggle navigation" onclick={() => onmenutoggle?.()}>☰</button>
  <div class="brand">
    <span class="brand-mark" aria-hidden="true">◈</span>
    <span class="brand-name">{config.appName}</span>
    <span class="brand-divider"></span>
    <span class="brand-org">{config.organization}</span>
  </div>
  <div class="header-right">
    <span class="as-of">Data as of {formatDate(config.referenceDate, 'dd MMM yyyy, HH:mm')} UTC</span>
    <span class="user">
      <span class="avatar">{initials}</span>
      <span class="user-name">{config.currentUser}</span>
    </span>
  </div>
</header>
