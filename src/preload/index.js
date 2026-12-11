import { ipcRenderer, contextBridge } from "electron";
const FULL_ONLY_CALLS = [
  "showBrowser",
  "hideBrowser",
  "browserNavigate",
  "browserGo",
  "browserSnapshot",
  "onBrowserState",
  "onBrowserMailto",
  "onPostingViewed",
  "unviewPosting",
  "onBrowserDownload",
  "onOpenBrowserSite",
  "queueEmail",
  "unqueueEmail",
  "clearMailQueue",
  "clearSentQueue",
  "sendQueuedMail",
  "queueLogRecord",
  "listQueueChats",
  "pinQueueChat",
  "setQueueChatDeleted",
  "clearPostingTags",
  "listJobs",
  "addJob",
  "updateJob",
  "removeJob",
  "importJobs",
  "exportJobs",
  "removeJobs",
  "removeKeptJobs",
  "readJobPage",
  "readJobPages",
  "openJobExport",
  "pickExportFolder",
  "setJobApplicant",
  "jobTabs",
  "openJob",
  "openJobTab",
  "selectJobTab",
  "closeJobTab",
  "onJobTabs",
  "runApply",
  "onApplyProgress",
  "closeApplyReview",
  "applyHistory",
  "applyActivity",
  "applyTrace",
  "openApplyTrace",
  "handoffApply",
  "reopenApply",
  "applyConfirmation",
  "listApplyAnswers",
  "updateApplyAnswer",
  "deleteApplyAnswer",
  "clearApplyAnswers",
  "applyTopicsCount",
  "clearApplyTopics",
  "startJobDetails",
  "startJobDetailsThenResumes",
  "readJobsThenResumes",
  "stopJobDetails",
  "clearJobDetails",
  "getJobDetails",
  "onJobDetails",
  "onJobDetailsUpdate",
  "startResumes",
  "generateResumes",
  "cancelResume",
  "stopResumes",
  "clearResumes",
  "getResumes",
  "onResumes",
  "onResumesUpdate",
  "checkAts",
  "stopAts",
  "clearAts",
  "getAts",
  "onAts",
  "onAtsUpdate",
  "readJobResume",
  "openJobResumePdf",
  "makeJobResumePdf",
  "jobResumePdfPath",
  "onJobResumeChanged",
  "onJobsSaved",
  "onJobFoldersMoved",
  "showResumePage",
  "hideResumePage",
  "onResumePageFrame",
  "wheelResumePage",
  "saveProxy",
  "removeProxy",
  "importProxies",
  "exportProxies",
  "setMainProxy",
  "checkProxy",
  "getApplicantDetails",
  "saveApplicantDetails",
  "pickApplicantResume",
  "removeApplicantResume",
  "openApplicantResume",
  "applicantResumePath",
  "readApplicantResume",
  "applicantResumeText",
  "dragFile"
];
const shared = {
  platform: process.platform === "darwin" || process.platform === "linux" ? process.platform : "win32",
  getBootstrap: () => ipcRenderer.invoke("cockpit:bootstrap"),
  getThreadHtml: (threadId) => ipcRenderer.invoke("cockpit:thread-html", threadId),
  getThreadText: (threadId) => ipcRenderer.invoke("cockpit:thread-text", threadId),
  searchThreads: (query) => ipcRenderer.invoke("cockpit:search", query),
  updateThreadState: (threadId, patch) => ipcRenderer.invoke("cockpit:update-thread", threadId, patch),
  updateThreadsState: (threadIds, patch) => ipcRenderer.invoke("cockpit:update-threads", threadIds, patch),
  storedThreadFields: (threadIds, fields) => ipcRenderer.invoke("cockpit:stored-thread-fields", threadIds, fields),
  deleteThreadsForever: (threadIds) => ipcRenderer.invoke("cockpit:delete-forever", threadIds),
  createMailFolder: (accountId, parentId, name) => ipcRenderer.invoke("cockpit:create-folder", accountId, parentId, name),
  renameMailFolder: (folderId, name) => ipcRenderer.invoke("cockpit:rename-folder", folderId, name),
  deleteMailFolder: (folderId) => ipcRenderer.invoke("cockpit:delete-folder", folderId),
  addThreadComment: (threadId, body) => ipcRenderer.invoke("cockpit:add-comment", threadId, body),
  assignThread: (threadId, assignment) => ipcRenderer.invoke("cockpit:assign-thread", threadId, assignment),
  saveDraft: (input) => ipcRenderer.invoke("cockpit:save-draft", input),
  deleteDraft: (threadId) => ipcRenderer.invoke("cockpit:delete-draft", threadId),
  readReplyTo: (threadId, messageId) => ipcRenderer.invoke("cockpit:reply-to", threadId, messageId),
  sendComposeMail: (input) => ipcRenderer.invoke("cockpit:send-mail", input),
  undoSend: (threadId, messageId) => ipcRenderer.invoke("cockpit:undo-send", threadId, messageId),
  retrySend: (threadId, messageId) => ipcRenderer.invoke("cockpit:retry-send", threadId, messageId),
  pickAttachments: () => ipcRenderer.invoke("cockpit:pick-attachments"),
  saveAttachmentToDisk: (attachment) => ipcRenderer.invoke("cockpit:save-attachment", attachment),
  updateInviteRsvp: (threadId, rsvp) => ipcRenderer.invoke("cockpit:update-rsvp", threadId, rsvp),
  respondToEvent: (eventId, rsvp) => ipcRenderer.invoke("cockpit:respond-event", eventId, rsvp),
  createCalendarEvent: (input) => ipcRenderer.invoke("cockpit:create-event", input),
  updateCalendarEvent: (input) => ipcRenderer.invoke("cockpit:update-event", input),
  requestEventBrief: (eventId) => ipcRenderer.invoke("cockpit:request-event-brief", eventId),
  saveEventBrief: (eventId, text) => ipcRenderer.invoke("cockpit:save-event-brief", eventId, text),
  rewriteEventBrief: (eventId) => ipcRenderer.invoke("cockpit:rewrite-event-brief", eventId),
  deleteCalendarEvent: (eventId) => ipcRenderer.invoke("cockpit:delete-event", eventId),
  undoDeleteCalendarEvent: (eventId, deleted) => ipcRenderer.invoke("cockpit:undo-delete-event", eventId, deleted),
  deleteCalendarSeries: (eventId) => ipcRenderer.invoke("cockpit:delete-event-series", eventId),
  undoDeleteCalendarSeries: (seriesId) => ipcRenderer.invoke("cockpit:undo-delete-event-series", seriesId),
  changeCalendarSeries: (input) => ipcRenderer.invoke("cockpit:change-event-series", input),
  deleteCalendarSeriesFrom: (eventId) => ipcRenderer.invoke("cockpit:delete-event-series-from", eventId),
  undoCalendarSeriesChange: (changeId) => ipcRenderer.invoke("cockpit:undo-event-series-change", changeId),
  detectEmailProvider: (email) => ipcRenderer.invoke("cockpit:detect-provider", email),
  connectImapAccount: (input) => ipcRenderer.invoke("cockpit:connect-imap", input),
  updateImapPassword: (accountId, password) => ipcRenderer.invoke("cockpit:update-imap-password", accountId, password),
  connectOAuthAccount: (input) => ipcRenderer.invoke("cockpit:connect-oauth", input),
  cancelSignIn: () => ipcRenderer.invoke("cockpit:cancel-sign-in"),
  saveGoogleSignInKey: (key) => ipcRenderer.invoke("cockpit:save-google-sign-in-key", key),
  saveMicrosoftSignInApp: (app) => ipcRenderer.invoke("cockpit:save-microsoft-sign-in-app", app),
  onSignInAuthorized: (listener) => {
    const handler = () => listener();
    ipcRenderer.on("cockpit:sign-in-authorized", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:sign-in-authorized", handler);
    };
  },
  setMainAccount: (accountId) => ipcRenderer.invoke("cockpit:set-main-account", accountId),
  signOutAllAccounts: () => ipcRenderer.invoke("cockpit:sign-out-all"),
  cloudBackupStatus: () => ipcRenderer.invoke("cloud-backup:status"),
  cloudBackupEnable: (input) => ipcRenderer.invoke("cloud-backup:enable", input),
  cloudBackupNow: () => ipcRenderer.invoke("cloud-backup:backup-now"),
  cloudBackupSyncNow: () => ipcRenderer.invoke("cloud-backup:sync-now"),
  cloudBackupDismissFirstMerge: () => ipcRenderer.invoke("cloud-backup:dismiss-first-merge"),
  cloudBackupRemoveDevice: (deviceId) => ipcRenderer.invoke("cloud-backup:remove-device", deviceId),
  cloudBackupMakeBackupDevice: () => ipcRenderer.invoke("cloud-backup:make-backup-device"),
  cloudBackupRecoveryKey: () => ipcRenderer.invoke("cloud-backup:show-recovery-key"),
  cloudBackupResolveConflict: (choice) => ipcRenderer.invoke("cloud-backup:resolve-conflict", choice),
  cloudBackupDisable: (options) => ipcRenderer.invoke("cloud-backup:disable", options),
  cloudBackupRestoreStart: (input) => ipcRenderer.invoke("cloud-backup:restore-start", input),
  cloudBackupRestoreWithKey: (input) => ipcRenderer.invoke("cloud-backup:restore-with-key", input),
  cloudBackupRestoreFinish: () => ipcRenderer.invoke("cloud-backup:restore-finish"),
  onCloudBackupStatus: (listener) => {
    const handler = (_event, status) => listener(status);
    ipcRenderer.on("cloud-backup:status-changed", handler);
    return () => ipcRenderer.removeListener("cloud-backup:status-changed", handler);
  },
  syncAccount: (accountId) => ipcRenderer.invoke("cockpit:sync-account", accountId),
  syncCalendar: (accountId) => ipcRenderer.invoke("cockpit:sync-calendar", accountId),
  getSyncProgress: () => ipcRenderer.invoke("cockpit:get-sync-progress"),
  updateAccount: (accountId, patch) => ipcRenderer.invoke("cockpit:update-account", accountId, patch),
  removeAccount: (accountId) => ipcRenderer.invoke("cockpit:remove-account", accountId),
  reorderAccounts: (accountIds) => ipcRenderer.invoke("cockpit:reorder-accounts", accountIds),
  clearDemoAccounts: () => ipcRenderer.invoke("cockpit:clear-demo"),
  saveProfile: (input) => ipcRenderer.invoke("cockpit:save-profile", input),
  deleteProfile: (profileId) => ipcRenderer.invoke("cockpit:delete-profile", profileId),
  confirmProfileAddress: (rawAddress) => ipcRenderer.invoke("cockpit:confirm-address", rawAddress),
  refreshProfileWeather: (profileId, force) => ipcRenderer.invoke("cockpit:refresh-weather", profileId, force),
  saveTemplate: (tpl) => ipcRenderer.invoke("cockpit:save-template", tpl),
  deleteTemplate: (id) => ipcRenderer.invoke("cockpit:delete-template", id),
  suggestEventFromMail: (threadId, messageId) => ipcRenderer.invoke("cockpit:suggest-event", threadId, messageId),
  saveAvailabilityOffer: (input) => ipcRenderer.invoke("cockpit:save-availability", input),
  deleteAvailabilityOffer: (offerId) => ipcRenderer.invoke("cockpit:delete-availability", offerId),
  toggleRule: (ruleId, enabled) => ipcRenderer.invoke("cockpit:toggle-rule", ruleId, enabled),
  createRule: (rule) => ipcRenderer.invoke("cockpit:create-rule", rule),
  updateRule: (ruleId, edit) => ipcRenderer.invoke("cockpit:update-rule", ruleId, edit),
  deleteRule: (ruleId) => ipcRenderer.invoke("cockpit:delete-rule", ruleId),
  updateSettings: (input) => ipcRenderer.invoke("cockpit:update-settings", input),
  runContactAction: (action, email) => ipcRenderer.invoke("cockpit:contact-action", action, email),
  agentState: () => ipcRenderer.invoke("cockpit:agent-state"),
  agentSaveSettings: (patch) => ipcRenderer.invoke("cockpit:agent-save-settings", patch),
  agentUpdateClient: (id, edit) => ipcRenderer.invoke("cockpit:agent-update-client", id, edit),
  agentRevokeClient: (id) => ipcRenderer.invoke("cockpit:agent-revoke-client", id),
  agentCreateToken: (input) => ipcRenderer.invoke("cockpit:agent-create-token", input),
  agentDownloadSkills: () => ipcRenderer.invoke("cockpit:agent-download-skills"),
  agentConnectClaudeDesktop: (token) => ipcRenderer.invoke("cockpit:agent-connect-claude-desktop", token),
  agentRequests: () => ipcRenderer.invoke("cockpit:agent-requests"),
  agentDecideApproval: (id, approve) => ipcRenderer.invoke("cockpit:agent-decide-approval", id, approve),
  agentDecideConsent: (id, decision) => ipcRenderer.invoke("cockpit:agent-decide-consent", id, decision),
  agentUndo: (token) => ipcRenderer.invoke("cockpit:agent-undo", token),
  agentAudit: (filters) => ipcRenderer.invoke("cockpit:agent-audit", filters),
  agentExportAudit: () => ipcRenderer.invoke("cockpit:agent-export-audit"),
  agentSkillText: (name) => ipcRenderer.invoke("cockpit:agent-skill-text", name),
  agentInstallSkills: (target) => ipcRenderer.invoke("cockpit:agent-install-skills", target),
  onAgentActivity: (listener) => {
    const handler = (_event, activity) => listener(activity);
    ipcRenderer.on("cockpit:agent-activity", handler);
    return () => ipcRenderer.removeListener("cockpit:agent-activity", handler);
  },
  onAgentRequests: (listener) => {
    const handler = (_event, requests) => listener(requests);
    ipcRenderer.on("cockpit:agent-requests", handler);
    return () => ipcRenderer.removeListener("cockpit:agent-requests", handler);
  },
  onThreadsChanged: (listener) => {
    const handler = (_event, update) => {
      listener(update);
    };
    ipcRenderer.on("cockpit:threads-changed", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:threads-changed", handler);
    };
  },
  onSyncProgress: (listener) => {
    const handler = (_event, progress) => {
      listener(progress);
    };
    ipcRenderer.on("cockpit:sync-progress", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:sync-progress", handler);
    };
  },
  onNotificationClicked: (listener) => {
    const handler = (_event, target) => {
      listener(target);
    };
    ipcRenderer.on("cockpit:notification-clicked", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:notification-clicked", handler);
    };
  },
  onEventAlerts: (listener) => {
    const handler = (_event, events) => {
      listener(events);
    };
    ipcRenderer.on("cockpit:event-alerts", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:event-alerts", handler);
    };
  },
  onWoke: (listener) => {
    const handler = () => {
      listener();
    };
    ipcRenderer.on("cockpit:woke", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:woke", handler);
    };
  },
  testCodeNotification: () => ipcRenderer.invoke("cockpit:test-code-notification"),
  askAiAssistant: (input) => ipcRenderer.invoke("cockpit:ask-ai", input),
  aiComposeAssist: (input) => ipcRenderer.invoke("cockpit:ai-compose-assist", input),
  generateThreadBrief: (threadId, fresh) => ipcRenderer.invoke("cockpit:ai-thread-brief", threadId, fresh),
  listHolidays: (input) => ipcRenderer.invoke("cockpit:list-holidays", input),
  describeHoliday: (input) => ipcRenderer.invoke("cockpit:describe-holiday", input),
  onAiProgress: (listener) => {
    const handler = (_event, update) => {
      listener(update);
    };
    ipcRenderer.on("cockpit:ai-progress", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:ai-progress", handler);
    };
  },
  prepareAi: () => ipcRenderer.invoke("cockpit:prepare-ai"),
  readAiUsage: (force) => ipcRenderer.invoke("cockpit:ai-usage", force),
  detectAiClis: () => ipcRenderer.invoke("cockpit:detect-ai-clis"),
  listAiModels: (provider) => ipcRenderer.invoke("cockpit:list-ai-models", provider),
  testAiProvider: (slot) => ipcRenderer.invoke("cockpit:test-ai-provider", slot),
  signInChatgpt: () => ipcRenderer.invoke("cockpit:chatgpt-sign-in"),
  cancelChatgptSignIn: () => ipcRenderer.invoke("cockpit:chatgpt-cancel-sign-in"),
  signOutChatgpt: () => ipcRenderer.invoke("cockpit:chatgpt-sign-out"),
  windowControl: (action) => ipcRenderer.invoke("cockpit:window-control", action),
  isWindowMaximized: () => ipcRenderer.invoke("cockpit:window-maximized"),
  onWindowMaximized: (listener) => {
    const handler = (_event, maximized) => {
      listener(maximized);
    };
    ipcRenderer.on("cockpit:window-maximized", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:window-maximized", handler);
    };
  },
  setAppBadge: (badge) => ipcRenderer.invoke("cockpit:app-badge", badge),
  setWindowTheme: (theme) => ipcRenderer.invoke("cockpit:set-theme", theme),
  openLogFolder: () => ipcRenderer.invoke("cockpit:open-logs"),
  openBackupFolder: () => ipcRenderer.invoke("cockpit:open-backups"),
  checkAccountStatus: (accountId) => ipcRenderer.invoke("cockpit:check-account-status", accountId),
  onBeforeClose: (listener) => {
    const handler = () => {
      void ipcRenderer.invoke("cockpit:close-saving").catch(() => void 0);
      void Promise.resolve().then(listener).then(
        (ready) => ready !== false,
        () => true
      ).then((ready) => ipcRenderer.invoke(ready ? "cockpit:ready-to-close" : "cockpit:keep-open")).catch(() => void 0);
    };
    ipcRenderer.on("cockpit:before-close", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:before-close", handler);
    };
  },
  onAskClose: (listener) => {
    const handler = () => listener();
    ipcRenderer.on("cockpit:ask-close", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:ask-close", handler);
    };
  },
  getAppUpdate: () => ipcRenderer.invoke("cockpit:app-update"),
  checkForUpdates: () => ipcRenderer.invoke("cockpit:check-for-updates"),
  downloadUpdate: () => ipcRenderer.invoke("cockpit:download-update"),
  restartToUpdate: () => ipcRenderer.invoke("cockpit:restart-to-update"),
  onAppUpdate: (listener) => {
    const handler = (_event, status) => {
      listener(status);
    };
    ipcRenderer.on("cockpit:app-update", handler);
    return () => {
      ipcRenderer.removeListener("cockpit:app-update", handler);
    };
  }
};
function liteStandIns() {
  const fails = () => Promise.reject(new Error("That’s only in the full edition of Blackhole Email."));
  return Object.fromEntries(
    FULL_ONLY_CALLS.map((name) => [
      name,
      name === "dragFile" ? () => void 0 : /^on[A-Z]/.test(name) ? () => () => void 0 : fails
    ])
  );
}
const api = { ...shared, ...liteStandIns() };
contextBridge.exposeInMainWorld("centralControl", api);
