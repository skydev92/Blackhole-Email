import {
  FolderInput,
  ChevronRight,
  MailCheck,
  ArchiveArrowUp,
  Archive,
  MailOpen,
  Mail,
  PinOff,
  Pin,
  Trash,
  ListChecks,
} from "lucide-react";
import React from "react";
import jsxRuntime from "react/jsx-runtime";
import {
  ad as M,
  AppDropdownMenu,
  AppDropdownMenuTrigger,
  AppDropdownMenuContent,
  MoveToMenuItems,
  useShortcutLabel,
  ThreadAvatar,
  formatTimeOrDate,
  useAppStore,
  useThreadList,
  useCheckedThreads,
  getAvailableBulkActions,
  canDeleteMailForever,
  TitleBarActions,
  formatNumber,
} from "../main.jsx";
const MENU_ICON_CLASS = "size-4";
function getMenuRowClass(n) {
  return M(
    "flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-left text-[13px] font-medium transition-colors duration-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent",
    n
      ? "text-destructive hover:bg-destructive/10"
      : "text-foreground hover:bg-secondary data-[state=open]:bg-secondary",
  );
}
function MoveToSubmenu({ accountId, threads }) {
  return (
    <AppDropdownMenu>
      <AppDropdownMenuTrigger asChild={true}>
        <button type="button" className={getMenuRowClass(false)}>
          <span aria-hidden="true" className="flex size-4 shrink-0 items-center justify-center text-muted-foreground">
            <FolderInput className={MENU_ICON_CLASS} />
          </span>
          <span className="min-w-0 flex-1 truncate">Move to…</span>
          <ChevronRight aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        </button>
      </AppDropdownMenuTrigger>
      {
        <AppDropdownMenuContent side="right" align="start" className="max-h-[min(60vh,400px)] w-56 overflow-y-auto">
          <MoveToMenuItems accountId={accountId} threads={threads} />
        </AppDropdownMenuContent>
      }
    </AppDropdownMenu>
  );
}
function ActionRow({ icon, label, shortcut, danger = false, disabled = false, onClick }) {
  const g = useShortcutLabel(),
    f = shortcut && g(shortcut);
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={getMenuRowClass(danger)}>
      <span
        aria-hidden="true"
        className={M(
          "flex size-4 shrink-0 items-center justify-center",
          danger ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {f && (
        <kbd className="inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-[5px] border border-border bg-surface-subtle px-1 font-sans text-[11px] leading-none font-medium whitespace-nowrap text-muted-foreground">
          {f}
        </kbd>
      )}
    </button>
  );
}
function SelectedThreadsPreview({ threads, activeMailbox }) {
  const [r] = threads;
  if (!r) return null;
  const d = Math.min(threads.length - 1, 2);
  return (
    <div className="relative w-full pt-4">
      {d >= 2 && (
        <div
          aria-hidden="true"
          className="absolute inset-x-6 top-0 bottom-6 rounded-xl border border-border bg-[color-mix(in_oklab,var(--card)_70%,var(--spark-canvas-bg))] spark-card-shadow"
        />
      )}
      {d >= 1 && (
        <div
          aria-hidden="true"
          className="absolute inset-x-3 top-2 bottom-3 rounded-xl border border-border bg-card spark-card-shadow"
        />
      )}
      <div className="relative flex items-center gap-3 rounded-xl border border-border bg-card px-3.5 py-3 spark-card-shadow">
        <ThreadAvatar thread={r} activeMailbox={activeMailbox} />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[13px] leading-[18px] font-semibold text-foreground">
              {r.draft ? `Draft, ${r.senderName}` : r.senderName}
            </span>
            <span className="shrink-0 text-[11px] leading-[18px] text-muted-foreground tabular-nums">
              {formatTimeOrDate(r.lastMessageAt)}
            </span>
          </div>
          <span className="truncate text-[12.5px] leading-[17px] text-foreground/80">{r.subject}</span>
        </div>
      </div>
    </div>
  );
}
function SelectionPanel() {
  const n = useAppStore((s) => s.accounts),
    o = useAppStore((s) => s.activeMailbox),
    r = useAppStore((s) => s.setCheckedThreads),
    d = useAppStore((s) => s.stopSelecting),
    p = useAppStore((s) => s.archiveThreads),
    b = useAppStore((s) => s.markThreadsUnread),
    g = useAppStore((s) => s.pinThreads),
    f = useAppStore((s) => s.trashThreads),
    F = useAppStore((s) => s.restoreThreads),
    z = useAppStore((s) => s.markThreadsNotSpam),
    A = useAppStore((s) => s.deleteForever),
    [D, N] = React.useState(false),
    { sections, visibleIds } = useThreadList(),
    t = useCheckedThreads(sections),
    u = t.ids.length,
    k = u === 1 ? "conversation" : "conversations",
    l = getAvailableBulkActions(o),
    y = React.useMemo(() => {
      const s = new Set(t.threads.map((h) => h.accountId));
      return s.size === 1 ? [...s][0] : null;
    }, [t.threads]),
    v = React.useMemo(() => {
      if (!l.deleteForever) return 0;
      const s = new Map(n.map((h) => [h.id, h]));
      return t.threads.filter((h) => {
        const w = s.get(h.accountId);
        return w !== undefined && !canDeleteMailForever(w);
      }).length;
    }, [l.deleteForever, n, t.threads]);
  return (
    <main aria-label="Selected Conversations" className="spark-canvas-surface flex h-full flex-col">
      <div className="app-drag-region flex h-9 shrink-0 items-center justify-end px-3">
        <TitleBarActions />
      </div>
      <div className="flex min-h-0 flex-1 overflow-y-auto px-6">
        <div className="m-auto flex w-full max-w-[300px] flex-col items-center pt-6 pb-16 transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1.5 starting:opacity-0">
          {u > 0 ? (
            <>
              {<SelectedThreadsPreview threads={t.threads} activeMailbox={o} />}
              <h2 className="mt-5 text-[15px] leading-5 font-semibold text-foreground tabular-nums">
                {formatNumber(u)} {k}
                {" selected"}
              </h2>
              <div className="mt-4 w-full rounded-xl border border-border bg-card p-1 spark-card-shadow">
                {D ? (
                  <div className="flex flex-col gap-3 p-2.5">
                    <div className="flex flex-col gap-0.5">
                      <p className="text-[13px] font-semibold text-foreground tabular-nums">
                        {"Delete "}
                        {formatNumber(u)} {k}
                        {" forever?"}
                      </p>
                      <p className="text-xs text-muted-foreground">You can’t undo this.</p>
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => N(false)}
                        className="pressable h-8 rounded-lg px-3 text-xs font-semibold text-foreground hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const s = t.ids;
                          (d(), A(s));
                        }}
                        className="pressable h-8 rounded-lg bg-destructive px-3 text-xs font-semibold text-destructive-foreground hover:bg-destructive/90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Delete Forever
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {l.notSpam && (
                      <ActionRow
                        icon={<MailCheck className={MENU_ICON_CLASS} />}
                        label="Not Spam"
                        shortcut="spam"
                        onClick={() => {
                          z(t.ids);
                        }}
                      />
                    )}
                    {l.restore && (
                      <ActionRow
                        icon={<ArchiveArrowUp className={MENU_ICON_CLASS} />}
                        label="Restore to Inbox"
                        onClick={() => {
                          F(t.ids);
                        }}
                      />
                    )}
                    {l.archive && (
                      <ActionRow
                        icon={<Archive className={MENU_ICON_CLASS} />}
                        label="Mark Done"
                        shortcut="markDone"
                        onClick={() => {
                          p(t.ids);
                        }}
                      />
                    )}
                    {y && o !== "drafts" && o !== "scheduled" && <MoveToSubmenu accountId={y} threads={t.threads} />}
                    {l.read && (
                      <>
                        {
                          <ActionRow
                            icon={<MailOpen className={MENU_ICON_CLASS} />}
                            label="Mark as Read"
                            shortcut={t.anyUnread ? "toggleRead" : undefined}
                            disabled={!t.anyUnread}
                            onClick={() => {
                              b(t.ids, false);
                            }}
                          />
                        }
                        {
                          <ActionRow
                            icon={<Mail className={MENU_ICON_CLASS} />}
                            label="Mark as Unread"
                            shortcut={t.anyUnread ? undefined : "toggleRead"}
                            disabled={!t.anyRead}
                            onClick={() => {
                              b(t.ids, true);
                            }}
                          />
                        }
                      </>
                    )}
                    {l.pin && (
                      <ActionRow
                        icon={
                          t.allPinned ? <PinOff className={MENU_ICON_CLASS} /> : <Pin className={MENU_ICON_CLASS} />
                        }
                        label={t.allPinned ? "Unpin" : "Pin"}
                        shortcut="pin"
                        onClick={() => {
                          g(t.ids, !t.allPinned);
                        }}
                      />
                    )}
                    <div role="separator" className="mx-2.5 my-1 h-px bg-border" />
                    {l.trash && (
                      <ActionRow
                        danger={true}
                        icon={<Trash className={MENU_ICON_CLASS} />}
                        label="Move to Trash"
                        shortcut="trash"
                        onClick={() => {
                          f(t.ids);
                        }}
                      />
                    )}
                    {l.deleteForever && (
                      <ActionRow
                        danger={true}
                        icon={<Trash className={MENU_ICON_CLASS} />}
                        label="Delete Forever"
                        onClick={() => N(true)}
                      />
                    )}
                  </>
                )}
              </div>
              {v > 0 && (
                <p className="mt-2.5 text-center text-[11.5px] leading-relaxed text-muted-foreground">
                  {"Gmail needs your OK before"}{" "}
                  {v === u ? (u === 1 ? "this one" : "these") : `${formatNumber(v)} of them`}{" "}
                  {"can be deleted forever. Reconnect at the top of the list."}
                </p>
              )}
              <div className="mt-3 flex items-center gap-1">
                {u < visibleIds.length && (
                  <button
                    type="button"
                    onClick={() => r(visibleIds)}
                    className="pressable h-7 rounded-md px-2.5 text-xs font-semibold text-primary hover:bg-accent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring tabular-nums"
                  >
                    {"Select All "}
                    {formatNumber(visibleIds.length)}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => r([])}
                  className="pressable h-7 rounded-md px-2.5 text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Clear Selection
                </button>
              </div>
            </>
          ) : (
            <>
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-xl bg-accent text-primary"
              >
                {<ListChecks className="size-5" />}
              </span>
              <h2 className="mt-4 text-[15px] leading-5 font-semibold text-foreground">Select conversations</h2>
              <p className="mt-1.5 text-center text-xs leading-relaxed text-muted-foreground">
                Click conversations in the list to select them. Shift-click selects everything in between.
              </p>
              {visibleIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => r(visibleIds)}
                  className="pressable mt-4 h-8 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground spark-card-shadow hover:bg-secondary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring tabular-nums"
                >
                  {"Select All "}
                  {formatNumber(visibleIds.length)}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
export { SelectionPanel };
