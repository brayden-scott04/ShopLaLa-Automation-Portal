# Graph Report - LaLaGreen-Automation-Portal  (2026-12-07)

## Corpus Check
- 297 files · ~249,755 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2419 nodes · 8369 edges · 96 communities (74 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 30 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `60433b42`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- calendar.ts
- PPC Top-Up Automation
- Auth & Staff Management
- Package Dependencies (package.json)
- Sponsored Brands Upload - Campaign Data
- shadcn/ui Component Registry Config
- PPC Schedule AI Import
- TypeScript Config
- product-block.tsx
- monday.com Dashboards — Comprehensive Reference
- utils.ts
- Sponsored Brands Bulk XLSX Builder
- Project Docs & External References
- Root Layout
- Root Redirect Page
- ESLint Config
- Next.js Config
- PostCSS Config
- File Icon Asset
- Globe Icon Asset
- Next.js Logo Asset
- Vercel Logo Asset
- Window Icon Asset
- LaLaGreen Automation Portal — Developer Guide
- sp-api.ts
- projects.ts
- page.tsx
- README.md
- AGENTS.md
- Next.js Breaking Changes Notice
- Admin Role Restriction Policy
- portal_session JWT Cookie
- LaLaGreen Automation Portal (Project Overview)
- No Self-Service Signup Policy
- Server Actions {data, error} Return Shape Convention
- Supabase staff Table
- Geist Font (next/font)
- Next.js Documentation
- create-next-app Bootstrapped Project
- Vercel Platform
- build.ts
- projects.ts
- tabs.tsx
- page-header.tsx
- mail.ts
- buildVideoBulk.ts
- skeleton.tsx
- fba-fee-tracker.ts
- product-block.tsx
- fba-fee-calculator.ts
- server.ts
- permissions.ts
- fba-fee-calculator.ts
- getStaffDirectory
- credentials.ts
- session.ts
- page.tsx
- fba-fee-tracker-constants.ts
- page-header.tsx
- nav.ts
- marketplaces.ts
- page.tsx
- build.ts
- dashboard-access-grid.tsx
- marketplaces.ts
- alert-change.tsx
- layout.tsx
- listing-score.ts
- staff-drilldown.tsx
- nav.tsx
- pricing-update.ts
- fba-fee-tracker-view.tsx
- task-form-dialog.tsx
- page-header.tsx
- session.ts
- task-form-dialog.tsx
- page.tsx
- devDependencies
- price-change-plans.ts
- fba-fee-calculator.ts
- restoreMailImpl
- package.json
- nav.tsx
- devDependencies
- vercel.json
- CalendarSummary
- canManageProfiles
- package.json
- session.ts
- canManageProfiles
- listing-table.tsx
- package.json
- staff-drilldown.tsx
- ai-chat.ts
- use-persisted-state.ts

## God Nodes (most connected - your core abstractions)
1. `cn()` - 272 edges
2. `createServiceClient()` - 207 edges
3. `getSession()` - 160 edges
4. `useT()` - 119 edges
5. `createClient()` - 102 edges
6. `requireItemEdit()` - 66 edges
7. `Button()` - 55 edges
8. `assertItemAccess()` - 52 edges
9. `useCanEdit()` - 51 edges
10. `getT()` - 41 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `SearchableSelect()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/ads-bulk-generator/searchable-select.tsx → lib/utils.ts
- `ToolButton()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/others/company-inbox/rich-text-editor.tsx → lib/utils.ts
- `PriorityPill()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/others/tasks/page.tsx → lib/utils.ts
- `PasswordField()` --calls--> `useT()`  [EXTRACTED]
  app/(portal)/settings/page.tsx → lib/i18n/client.tsx

## Import Cycles
- None detected.

## Communities (96 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.11
Nodes (31): Row, BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, FeeAlert (+23 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (86): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), relativeDayLabel(), statusBadgeClass(), PpcTopUpCharts() (+78 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.13
Nodes (60): AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createCalendar(), createTask(), deleteCalendar() (+52 more)

### Community 3 - "Package Dependencies (package.json)"
Cohesion: 0.08
Nodes (26): dependencies, @anthropic-ai/sdk, @base-ui/react, bcryptjs, class-variance-authority, clsx, date-holidays, @dnd-kit/core (+18 more)

### Community 4 - "Sponsored Brands Upload - Campaign Data"
Cohesion: 0.12
Nodes (20): InlineReply(), InlineReplyHandle, InlineReplyProps, MODES, ReplyDraft, SendResult, splitAddresses(), COLORS (+12 more)

### Community 5 - "shadcn/ui Component Registry Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 6 - "PPC Schedule AI Import"
Cohesion: 0.07
Nodes (77): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, wrapToDay(), ZoneSelect(), MiniStat() (+69 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.06
Nodes (30): PlaceholderPage(), sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), adsBulkGenerator, advertisements (+22 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.10
Nodes (23): Option, SearchableSelect(), ChatPanel(), markdownComponents, fromForm(), LANG_KEYS, Save, Section (+15 more)

### Community 10 - "utils.ts"
Cohesion: 0.08
Nodes (45): WorkflowDiagram(), DeleteFileDialog(), TeamEditDialog(), UploadDialog(), EditStepButton(), FileList(), fill(), Segmented() (+37 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.18
Nodes (35): addQuote(), addSupplier(), archiveSourcing(), clip(), completeSourcing(), deleteQuotes(), deleteSourcingProduct(), deleteSupplier() (+27 more)

### Community 13 - "Root Layout"
Cohesion: 0.12
Nodes (13): MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, PageHeader(), ExistingAmazonSku, Sku (+5 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.08
Nodes (49): accessSummary(), EMPTY_ACCESS, ManageUsersPage(), StaffMember, DefaultPageCard(), PasswordField(), SettingsPage(), changeOwnPassword() (+41 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.04
Nodes (46): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+38 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (53): AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), PersonRow() (+45 more)

### Community 25 - "projects.ts"
Cohesion: 0.15
Nodes (25): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), Result (+17 more)

### Community 26 - "page.tsx"
Cohesion: 0.06
Nodes (67): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku() (+59 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.36
Nodes (8): GET(), countUnread(), getUnreadNotificationCount(), listNotifications(), markAllNotificationsRead(), markNotificationRead(), Row, toNotification()

### Community 42 - "projects.ts"
Cohesion: 0.15
Nodes (22): workflowAccess(), GET(), POST(), sourcingAccess(), GET(), POST(), requireView(), requireViewer() (+14 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.25
Nodes (19): compareProfileTasks(), NewTeamDialog(), PersonChip(), StaffProfileView(), TaskPriorityPill(), addFunctionalManager(), addTeamMember(), createTeam() (+11 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (59): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+51 more)

### Community 45 - "mail.ts"
Cohesion: 0.10
Nodes (31): GET(), STATUS, blockTargetOf(), cachedFetchMessages(), cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), findSentMailbox() (+23 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.06
Nodes (56): EMPTY_SIZES, LinkField(), ProductDetail(), quoteLabel(), QuoteRow(), MOVE_OPTIONS, ProductDialog(), ProductForm() (+48 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.24
Nodes (19): SCOPE_OPTIONS, WEEKDAY_FULL, WEEKDAY_SHORT, ACCOUNT_NAMES, BlockedSendersDialog(), formatDay(), PingButton(), markdownComponents (+11 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.09
Nodes (34): PortalLayout(), DashboardLink(), parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount(), foldKey() (+26 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.09
Nodes (30): AlertChange(), AlertHeading(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow(), norm() (+22 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.09
Nodes (63): HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText(), CoverageBar(), PersonChip(), SkillDetailView() (+55 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (37): Home(), GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout() (+29 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.18
Nodes (22): CalendarSidebar(), DeleteScopeDialog(), NameCalendarDialog(), WEEKDAY_INITIALS, YearView(), CalendarPage(), isViewMode(), monthAnchor() (+14 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.18
Nodes (16): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+8 more)

### Community 56 - "session.ts"
Cohesion: 0.15
Nodes (17): Row, Align, BulletRatio(), Count(), ListingTableRow, Ratio(), SortState, Th() (+9 more)

### Community 57 - "page.tsx"
Cohesion: 0.25
Nodes (16): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), Result (+8 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.11
Nodes (26): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+18 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.08
Nodes (35): SortTh(), StatTile(), Delta(), SortTh(), StatTile(), BroadcastButton(), ICONS, PingCandidate (+27 more)

### Community 60 - "nav.ts"
Cohesion: 0.13
Nodes (16): AccessibleCalendar, CalendarMember, TaskInput, TaskUpdate, CalendarMemberRole, CalendarRole, FIXED_CALENDAR_COLORS, RepeatFreq (+8 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.15
Nodes (27): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode (+19 more)

### Community 62 - "page.tsx"
Cohesion: 0.12
Nodes (32): addProductPrice(), cleanDetails(), cleanPrice(), deleteProductPrice(), importProductPrices(), listFactories(), listProductPrices(), NUMERIC_DETAILS (+24 more)

### Community 63 - "build.ts"
Cohesion: 0.28
Nodes (14): AdsBulkGeneratorPage(), createBrandLogo(), createStoreUrl(), deleteBrandLogo(), deletePdpPreset(), deleteStoreUrl(), listBrandLogos(), listPdpPresets() (+6 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.14
Nodes (20): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+12 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.14
Nodes (30): ActionResult, BrandLibraryItem, BrandLibrarySection(), PpcTopUpPage(), toNumericAmount(), COUNTRIES, DeleteConfirm(), useCanEdit() (+22 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.16
Nodes (17): Banded, expectedFbaFee(), FeeInput, fromRows(), incremental(), IncrementalRate, priceBandOf(), RateTables (+9 more)

### Community 67 - "layout.tsx"
Cohesion: 0.13
Nodes (25): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Step, Block, BlockMode (+17 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.11
Nodes (32): STEPS, WizardStep, AssetsSection(), BrandsSection(), KeywordGarageSection(), CampaignProduct, createBrand(), createKeywordTheme() (+24 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.16
Nodes (19): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+11 more)

### Community 70 - "nav.tsx"
Cohesion: 0.12
Nodes (28): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Filter, KIND_SEVERITY, rankText(), relativeTime() (+20 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.14
Nodes (17): DashboardPage(), BroadcastCandidate, ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), INITIAL_DIMENSION (+9 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.12
Nodes (28): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+20 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.17
Nodes (26): addTaskUpdate(), AssigneeDiff, AssigneeRow, assigneesFor(), createTrackedTask(), deleteTrackedTask(), editTaskUpdate(), insertUpdate() (+18 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.13
Nodes (26): AccessRow(), ManageAccessDialog(), LanguageCard(), DirectoryEntry, JobRoleEditor(), TeamPage(), EventLine(), LoginForm() (+18 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.09
Nodes (36): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+28 more)

### Community 77 - "page.tsx"
Cohesion: 0.10
Nodes (47): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+39 more)

### Community 78 - "devDependencies"
Cohesion: 0.13
Nodes (23): POST(), POST(), SkillsOverviewPage(), sendBroadcast(), getPageGuide(), normalizePath(), PageGuide, Result (+15 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.08
Nodes (45): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST() (+37 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.30
Nodes (16): toResult(), TaskFormDialog(), MONTH_WEEK_OPTIONS, addDays(), addMonths(), diffDays(), fromDateKey(), toDateKey() (+8 more)

### Community 82 - "package.json"
Cohesion: 0.10
Nodes (29): RFC-5322, buildRawMessage(), CRLF, encodeHeaderText(), extractText(), fetchMessages(), findImageParts(), findTextPart() (+21 more)

### Community 83 - "nav.tsx"
Cohesion: 0.20
Nodes (16): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+8 more)

### Community 84 - "devDependencies"
Cohesion: 0.11
Nodes (26): inter, metadata, RootLayout(), LoginPage(), OrgChartPage(), CORE_VALUES, CoreValue, CoreValues() (+18 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, tsx, @types/bcryptjs, @types/mailparser (+5 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.22
Nodes (15): dedupeAddresses(), parseAddressList(), sendMailReplyImpl(), sendTitanEmail(), sendYahooEmail(), ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities() (+7 more)

### Community 88 - "package.json"
Cohesion: 0.11
Nodes (28): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+20 more)

### Community 89 - "session.ts"
Cohesion: 0.20
Nodes (12): envelopeSenders(), findTrashMailbox(), folderPath(), listMailEmailsImpl(), listTitanEmails(), listYahooEmails(), restoreMailImpl(), restoreTitanEmail() (+4 more)

### Community 90 - "canManageProfiles"
Cohesion: 0.42
Nodes (7): isPingKind(), NOTIFICATION_KINDS, NotificationChange, NotificationData, NotificationKind, NotificationSource, NotifyInput

### Community 91 - "listing-table.tsx"
Cohesion: 0.11
Nodes (34): FeedbackPage(), CategoryPill(), DATE_TIME, FeedbackList(), FeedbackRow(), StatusFilter, FeedbackWidget(), listeners (+26 more)

### Community 92 - "package.json"
Cohesion: 0.22
Nodes (8): name, private, scripts, build, dev, lint, start, version

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.38
Nodes (4): StaffDrilldown(), Tab, getStaffProfile(), listProfileTasks()

### Community 94 - "ai-chat.ts"
Cohesion: 0.53
Nodes (5): IMAGE_KINDS, POST(), FILE_KINDS, isWorkbookName(), SourcingFileKind

### Community 95 - "use-persisted-state.ts"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

## Knowledge Gaps
- **423 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+418 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Root Redirect Page`, `sp-api.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `buildVideoBulk.ts`, `skeleton.tsx`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `getStaffDirectory`, `session.ts`, `fba-fee-tracker-constants.ts`, `marketplaces.ts`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `layout.tsx`, `listing-score.ts`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `page.tsx`, `fba-fee-calculator.ts`, `restoreMailImpl`, `package.json`, `listing-table.tsx`?**
  _High betweenness centrality (0.157) - this node is a cross-community bridge._
- **Why does `getSession()` connect `Auth & Staff Management` to `calendar.ts`, `PPC Top-Up Automation`, `PPC Schedule AI Import`, `product-block.tsx`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Redirect Page`, `sp-api.ts`, `page.tsx`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `server.ts`, `permissions.ts`, `page.tsx`, `page.tsx`, `build.ts`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `devDependencies`, `price-change-plans.ts`, `package.json`, `nav.tsx`, `canManageProfiles`, `package.json`, `session.ts`, `listing-table.tsx`, `staff-drilldown.tsx`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `Sponsored Brands Bulk XLSX Builder` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `utils.ts`, `sp-api.ts`, `page.tsx`, `build.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `fba-fee-calculator.ts`, `page.tsx`, `page.tsx`, `build.ts`, `listing-score.ts`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page.tsx`, `devDependencies`, `nav.tsx`, `session.ts`, `canManageProfiles`, `listing-table.tsx`, `staff-drilldown.tsx`, `ai-chat.ts`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _426 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `calendar.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.10795454545454546 - nodes in this community are weakly interconnected._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.053479381443298966 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.1251366120218579 - nodes in this community are weakly interconnected._