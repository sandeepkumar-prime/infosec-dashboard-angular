<script lang="ts">
  import { link, router } from '../router.svelte';

  interface NavItem {
    label: string;
    route: string;
    icon: string;
    description: string;
  }

  let { collapsed = false }: { collapsed?: boolean } = $props();

  const navItems: NavItem[] = [
    { label: 'Security Dashboard', route: '/dashboard', icon: '▦', description: 'Posture overview' },
    { label: 'Security Reports', route: '/reports', icon: '☷', description: 'Findings register' }
  ];

  // Angular routerLinkActive: active for the route and its children.
  const isActive = (route: string) => router.path === route || router.path.startsWith(route + '/');
</script>

<nav class="sidebar" class:collapsed aria-label="Main navigation">
  <div class="nav-section">Navigation</div>
  {#each navItems as item (item.route)}
    <a
      class="nav-link"
      class:active={isActive(item.route)}
      href={item.route}
      use:link
      title={collapsed ? item.label : undefined}
    >
      <span class="nav-icon" aria-hidden="true">{item.icon}</span>
      <span class="nav-text">
        <span class="nav-label">{item.label}</span>
        <span class="nav-desc">{item.description}</span>
      </span>
    </a>
  {/each}
  <div class="sidebar-footer">
    <span class="nav-text">v1.0.0 · Mock data</span>
  </div>
</nav>
