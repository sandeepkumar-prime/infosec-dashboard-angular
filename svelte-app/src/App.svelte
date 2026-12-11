<script lang="ts">
  import { config } from './lib/config';
  import Header from './lib/layout/Header.svelte';
  import Sidebar from './lib/layout/Sidebar.svelte';
  import Toast from './lib/layout/Toast.svelte';
  import { matchRoute, router, startRouter } from './lib/router.svelte';

  let sidebarCollapsed = $state(false);

  const route = $derived(matchRoute(router.path));

  $effect(() => startRouter());

  // Browser tab title from the active route (Angular: route data.title + Title service).
  $effect(() => {
    document.title = 'title' in route ? `${route.title} | ${config.appName}` : config.appName;
  });
</script>

<div class="shell">
  <Header onmenutoggle={() => (sidebarCollapsed = !sidebarCollapsed)} />
  <div class="shell-body">
    <Sidebar collapsed={sidebarCollapsed} />
    <main class="content">
      {#if 'name' in route}
        <!-- Route-level code splitting (Angular: loadChildren) -->
        {#if route.name === 'dashboard'}
          {#await import('./routes/dashboard/Dashboard.svelte') then { default: Dashboard }}
            <Dashboard />
          {/await}
        {:else}
          {#await import('./routes/reports/Reports.svelte') then { default: Reports }}
            <Reports findingId={route.id} />
          {/await}
        {/if}
      {/if}
    </main>
  </div>
  <Toast />
</div>

<style>
  .shell { display: flex; flex-direction: column; height: 100vh; }
  .shell-body { display: flex; flex: 1; min-height: 0; }
  .content { flex: 1; overflow-y: auto; padding: 24px 28px 40px; min-width: 0; }
  @media (max-width: 760px) {
    .content { padding: 16px; }
  }
</style>
