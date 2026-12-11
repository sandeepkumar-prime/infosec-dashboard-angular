<script lang="ts" module>
  import type { FindingStatus } from '../../lib/models';

  export const COMMENT_MIN_LENGTH = 10;
  export const COMMENT_MAX_LENGTH = 300;

  export interface StatusFormErrors {
    statusRequired: boolean;
    statusUnchanged: boolean;
    commentRequired: boolean;
    commentMinLength: boolean;
    commentMaxLength: boolean;
  }

  /** Validation rules of the Angular reactive form, as a pure function. */
  export function validateStatusForm(
    status: FindingStatus | '',
    comment: string,
    current: FindingStatus | undefined
  ): StatusFormErrors {
    return {
      statusRequired: !status,
      statusUnchanged: status === current,
      commentRequired: comment.length === 0,
      commentMinLength: comment.length > 0 && comment.length < COMMENT_MIN_LENGTH,
      commentMaxLength: comment.length > COMMENT_MAX_LENGTH
    };
  }
</script>

<script lang="ts">
  import { untrack } from 'svelte';
  import SeverityBadge from '../../lib/components/SeverityBadge.svelte';
  import StatusBadge from '../../lib/components/StatusBadge.svelte';
  import { dueStatus, formatDate, formatNumber } from '../../lib/format';
  import { FINDING_STATUSES } from '../../lib/models';
  import { navigate, router } from '../../lib/router.svelte';
  import { showToast } from '../../lib/services/notifications.svelte';
  import { securityData } from '../../lib/services/security-data.svelte';

  /** Detail drawer for one finding (route: /reports/:id) with a status-update form. */
  let { id }: { id: string } = $props();

  const finding = $derived(securityData.getFindingById(id));
  const findingId = $derived(finding?.id);

  let status = $state<FindingStatus | ''>('');
  let comment = $state('');
  let statusTouched = $state(false);
  let commentTouched = $state(false);
  let commentDirty = $state(false);

  function resetForm(next: FindingStatus) {
    status = next;
    comment = '';
    statusTouched = commentTouched = commentDirty = false;
  }

  // Reset the form when a different finding is opened (not when the same one updates).
  $effect.pre(() => {
    if (findingId) {
      untrack(() => resetForm(finding!.status));
    }
  });

  const errors = $derived(validateStatusForm(status, comment, finding?.status));
  const commentInvalid = $derived(errors.commentRequired || errors.commentMinLength || errors.commentMaxLength);
  const invalid = $derived(errors.statusRequired || errors.statusUnchanged || commentInvalid);
  const showCommentError = $derived(commentInvalid && (commentDirty || commentTouched));
  const overdue = $derived(!!finding && securityData.isOverdue(finding));
  const history = $derived(finding ? [...finding.history].reverse() : []);

  function submit(event: SubmitEvent) {
    event.preventDefault();
    if (!finding || invalid || !status) {
      statusTouched = commentTouched = true;
      return;
    }
    const updated = securityData.updateFindingStatus(finding.id, status, comment);
    if (updated) {
      showToast(`Finding ${updated.id} updated to "${updated.status}"`, 'success');
      resetForm(updated.status);
    }
  }

  /** Back to the list, preserving the query string (Angular: navigate '../' preserve). */
  function close() {
    navigate('/reports' + router.search);
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      close();
    }
  }
</script>

<svelte:document onkeydown={onKeydown} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="backdrop" onclick={close}></div>
<!-- svelte-ignore a11y_no_noninteractive_element_to_interactive_role -->
<aside class="drawer" role="dialog" aria-label="Finding details">
  {#if finding}
    <header class="drawer-header">
      <div>
        <div class="drawer-id mono">{finding.id}</div>
        <h2 class="drawer-title">{finding.title}</h2>
        <div class="drawer-badges">
          <SeverityBadge severity={finding.severity} />
          <StatusBadge status={finding.status} />
          <span class="due" class:overdue>{dueStatus(finding.dueDate)}</span>
        </div>
      </div>
      <button type="button" class="close-btn" aria-label="Close" onclick={close}>×</button>
    </header>

    <div class="drawer-body">
      <section>
        <h3>Description</h3>
        <p>{finding.description}</p>
      </section>

      <dl class="facts">
        <div><dt>Domain</dt><dd>{finding.domain}</dd></div>
        <div><dt>Asset</dt><dd class="mono">{finding.asset}</dd></div>
        <div><dt>Owner</dt><dd>{finding.owner}</dd></div>
        <div><dt>CVSS Score</dt><dd>{formatNumber(finding.cvssScore, 1, 1)}</dd></div>
        <div><dt>Discovered</dt><dd>{formatDate(finding.discoveredOn, 'dd MMM yyyy')}</dd></div>
        <div><dt>Due Date</dt><dd>{formatDate(finding.dueDate, 'dd MMM yyyy')}</dd></div>
      </dl>

      <section>
        <h3>Recommended Remediation</h3>
        <p>{finding.remediation}</p>
      </section>

      <section class="update">
        <h3>Update Status</h3>
        <form onsubmit={submit} novalidate>
          <label for="status-select">New status</label>
          <select id="status-select" bind:value={status} onblur={() => (statusTouched = true)}>
            {#each FINDING_STATUSES as s (s)}
              <option value={s}>{s}</option>
            {/each}
          </select>
          {#if errors.statusUnchanged && (statusTouched || commentDirty)}
            <div class="error">Select a status different from the current status.</div>
          {/if}

          <label for="comment">Comment</label>
          <textarea
            id="comment"
            rows="3"
            maxlength={COMMENT_MAX_LENGTH}
            placeholder="Describe the action taken (min. {COMMENT_MIN_LENGTH} characters)"
            bind:value={comment}
            oninput={() => (commentDirty = true)}
            onblur={() => (commentTouched = true)}
          ></textarea>
          <div class="form-row">
            {#if showCommentError}
              <span class="error">
                {#if errors.commentRequired}Comment is required.{/if}
                {#if errors.commentMinLength}Comment must be at least {COMMENT_MIN_LENGTH} characters.{/if}
              </span>
            {/if}
            <span class="counter">{comment.length}/{COMMENT_MAX_LENGTH}</span>
          </div>

          <button type="submit" class="btn btn-primary" disabled={invalid}>Update status</button>
        </form>
      </section>

      <section>
        <h3>History</h3>
        <ol class="timeline">
          {#each history as entry, i (i)}
            <li>
              <div class="tl-head">
                <StatusBadge status={entry.status} />
                <span class="tl-date">{formatDate(entry.date, 'dd MMM yyyy, HH:mm')}</span>
              </div>
              <div class="tl-comment">{entry.comment}</div>
              <div class="tl-by">by {entry.updatedBy}</div>
            </li>
          {/each}
        </ol>
      </section>
    </div>
  {:else}
    <header class="drawer-header">
      <h2 class="drawer-title">Finding not found</h2>
      <button type="button" class="close-btn" aria-label="Close" onclick={close}>×</button>
    </header>
    <div class="drawer-body">
      <p>No finding exists with ID <strong class="mono">{id}</strong>.</p>
    </div>
  {/if}
</aside>
