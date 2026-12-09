import { Command } from "cmdk";
import {
  Search,
  Edit,
  Sparkles,
  Home,
  Inbox,
  CalendarDays,
  Workflow,
  RefreshCw,
  PanelLeft,
  MoonStar,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Users,
  Settings,
  Layers,
  Mail,
} from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import jsxRuntime from "react/jsx-runtime";
import {
  useAppStore,
  useShortcutLabel,
  stepTextScalePercent,
  reportSettingSaveError,
  DEFAULT_TEXT_SCALE_PERCENT,
  DialogTitle,
  Mascot,
} from "../main.jsx";
const Dialog = DialogPrimitive.Dialog;
const DialogPortal = DialogPrimitive.DialogPortal;
const DialogOverlay = DialogPrimitive.DialogOverlay;
const DialogContent = DialogPrimitive.Content;
const emptyCommandList = [],
  GROUP_HEADING_CLASS =
    "[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:text-muted-foreground",
  COMMAND_ITEM_CLASS =
    "flex h-9 cursor-pointer items-center justify-between gap-3 rounded-[14px] px-2.5 text-xs font-medium text-foreground aria-selected:bg-accent aria-selected:text-accent-foreground",
  COMMAND_ITEM_ICON_CLASS = "size-3.5 shrink-0 text-muted-foreground",
  SHORTCUT_KEY_CLASS =
    "rounded-md border border-border bg-secondary px-1.5 py-px font-sans text-[10.5px] font-medium whitespace-nowrap text-muted-foreground";
function ShortcutKeys({ keys }) {
  return keys ? <kbd className={SHORTCUT_KEY_CLASS}>{keys}</kbd> : null;
}
function CommandPalette() {
  const x = useAppStore((s) => s.commandOpen),
    h = useAppStore((s) => s.setCommandOpen),
    z = useAppStore((s) => s.accounts),
    _ = useAppStore((s) => (s.commandOpen ? s.threads : emptyCommandList)),
    d = useAppStore((s) => s.setSurface),
    u = useAppStore((s) => s.setActiveAccount),
    M = useAppStore((s) => s.selectThread),
    C = useAppStore((s) => s.openCompose),
    T = useAppStore((s) => s.toggleThemeQuick),
    O = useAppStore((s) => s.toggleSidebarExpanded),
    j = useAppStore((s) => s.openSettings),
    D = useAppStore((s) => s.syncMailboxes),
    E = useAppStore((s) => s.setAiAssistantOpen),
    r = useShortcutLabel(),
    g = (s) => {
      const { settings, saveAppSettings } = useAppStore.getState(),
        N = stepTextScalePercent(settings.textScale, s);
      N !== settings.textScale &&
        reportSettingSaveError(
          saveAppSettings({
            textScale: N,
          }),
        );
    },
    L = () => {
      const { settings, saveAppSettings } = useAppStore.getState();
      settings.textScale !== DEFAULT_TEXT_SCALE_PERCENT &&
        reportSettingSaveError(
          saveAppSettings({
            textScale: DEFAULT_TEXT_SCALE_PERCENT,
          }),
        );
    },
    n = (s) => {
      (s(), h(false));
    };
  return (
    <Dialog open={x} onOpenChange={h}>
      <DialogPortal>
        <DialogOverlay className="app-no-drag fixed inset-0 z-40 bg-scrim backdrop-blur-[2px]" />
        {
          <DialogContent
            aria-describedby={undefined}
            className="app-no-drag fixed top-[16%] left-1/2 z-50 w-full max-w-xl -translate-x-1/2 overflow-hidden rounded-[22px] border border-border bg-popover text-popover-foreground spark-floating-shadow overscroll-contain focus-visible:outline-none"
          >
            <DialogTitle className="sr-only">Command Menu</DialogTitle>
            <Command className="flex flex-col">
              <div className="flex items-center gap-2.5 border-b border-border px-4 py-3">
                <Search aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
                <Command.Input
                  aria-label="Type a command, mailbox or email subject"
                  placeholder="Type a command, mailbox or email subject…"
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none"
                />
                <kbd className={SHORTCUT_KEY_CLASS}>Esc</kbd>
              </div>
              <Command.List className="max-h-80 overflow-y-auto p-1.5 overscroll-contain">
                <Command.Empty className="flex flex-col items-center gap-2.5 py-8 text-center text-xs text-muted-foreground">
                  <Mascot size={36} />
                  No matching command or email.
                </Command.Empty>
                <Command.Group heading="Actions" className={GROUP_HEADING_CLASS}>
                  <Command.Item onSelect={() => n(() => C())} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      <Edit aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />
                      <span>Compose New Email</span>
                    </span>
                    {<ShortcutKeys keys={r("compose")} />}
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => E(true))} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      <Sparkles aria-hidden="true" className="size-3.5 shrink-0 text-ai" />
                      <span>Ask +ai</span>
                    </span>
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => d("home"))} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      {<Home aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />}
                      <span>Open Home</span>
                    </span>
                    {<ShortcutKeys keys={r("goHome")} />}
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => d("mail"))} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      <Inbox aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />
                      <span>Open Mail</span>
                    </span>
                    {<ShortcutKeys keys={r("goMail")} />}
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => d("calendar"))} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      <CalendarDays aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />
                      <span>Open Calendar</span>
                    </span>
                    {<ShortcutKeys keys={r("goCalendar")} />}
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => d("agents"))} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      {<Workflow aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />}
                      <span>Open AI Agents</span>
                    </span>
                    {<ShortcutKeys keys={r("goAgents")} />}
                  </Command.Item>
                  {false}
                  <Command.Item
                    onSelect={() =>
                      n(() => {
                        D("all");
                      })
                    }
                    className={COMMAND_ITEM_CLASS}
                  >
                    <span className="flex items-center gap-2.5">
                      <RefreshCw aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />
                      <span>Sync All Mailboxes</span>
                    </span>
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => O())} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      {<PanelLeft aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />}
                      <span>Expand or Collapse Sidebar</span>
                    </span>
                    {<ShortcutKeys keys={r("sidebar")} />}
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => T())} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      {<MoonStar aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />}
                      <span>Switch Light or Dark Theme</span>
                    </span>
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => g(1))} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      {<ZoomIn aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />}
                      <span>Larger Text</span>
                    </span>
                    {<ShortcutKeys keys={r("zoomIn")} />}
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => g(-1))} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      {<ZoomOut aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />}
                      <span>Smaller Text</span>
                    </span>
                    {<ShortcutKeys keys={r("zoomOut")} />}
                  </Command.Item>
                  <Command.Item onSelect={() => n(L)} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      {<RotateCcw aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />}
                      <span>Reset Text Size</span>
                    </span>
                    {<ShortcutKeys keys={r("zoomReset")} />}
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => j("profiles"))} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      <Users aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />
                      <span>Manage Profiles</span>
                    </span>
                  </Command.Item>
                  <Command.Item onSelect={() => n(() => j("accounts"))} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      {<Settings aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />}
                      <span>{"Settings & Accounts"}</span>
                    </span>
                    {<ShortcutKeys keys={r("settings")} />}
                  </Command.Item>
                </Command.Group>
                <Command.Group heading="Go to Mailbox" className={GROUP_HEADING_CLASS}>
                  <Command.Item onSelect={() => n(() => u("all"))} className={COMMAND_ITEM_CLASS}>
                    <span className="flex items-center gap-2.5">
                      {<Layers aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />}
                      <span>All Inboxes</span>
                    </span>
                    {<ShortcutKeys keys={r("goInbox")} />}
                  </Command.Item>
                  {z.map((s) => (
                    <Command.Item
                      key={s.id}
                      value={`${s.displayName} ${s.email}`}
                      onSelect={() => n(() => u(s.id))}
                      className={COMMAND_ITEM_CLASS}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          aria-hidden="true"
                          style={{
                            backgroundColor: s.avatarHex,
                          }}
                          className="flex size-4 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white"
                        >
                          <span translate="no">{s.initial}</span>
                        </span>
                        <span translate="no" className="truncate">
                          {s.email}
                        </span>
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">{s.displayName}</span>
                    </Command.Item>
                  ))}
                </Command.Group>
                <Command.Group heading="Recent Conversations" className={GROUP_HEADING_CLASS}>
                  {_.slice(0, 6).map((s) => (
                    <Command.Item
                      key={s.id}
                      value={`${s.senderName} ${s.subject}`}
                      onSelect={() =>
                        n(() => {
                          (d("mail"), M(s.id));
                        })
                      }
                      className={COMMAND_ITEM_CLASS}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Mail aria-hidden="true" className={COMMAND_ITEM_ICON_CLASS} />
                        <span className="truncate">{s.subject}</span>
                      </span>
                      <span className="max-w-[40%] shrink-0 truncate text-[11px] text-muted-foreground">
                        {s.senderName}
                      </span>
                    </Command.Item>
                  ))}
                </Command.Group>
              </Command.List>
            </Command>
          </DialogContent>
        }
      </DialogPortal>
    </Dialog>
  );
}
export { CommandPalette };
