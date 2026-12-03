<script>
  import { Block, Button } from 'framework7-svelte';
  import { t } from '../shared/i18n.js';
  import { exportOperationDiagnostics } from '../popup/export-operation-diagnostics.js';

  const extensionVersion = chrome.runtime.getManifest().version;
  let diagnosticMessage = '';

  async function exportDiagnostics() {
    try {
      await exportOperationDiagnostics();
      diagnosticMessage = t('optionsDiagnosticsRequested');
    } catch {
      diagnosticMessage = t('optionsDiagnosticsFailed');
    }
  }
</script>

<Block inset class="extension-version">yt-dlp-gui v{extensionVersion}</Block>
<Block inset class="tool-settings">
  <div class="tool-settings-heading">{t('optionsDiagnostics')}</div>
  <Button small fill onClick={exportDiagnostics}>{t('optionsExportDiagnostics')}</Button>
  {#if diagnosticMessage}<p role="status">{diagnosticMessage}</p>{/if}
</Block>
