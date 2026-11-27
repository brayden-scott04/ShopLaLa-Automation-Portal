# Graph Report - LaLaGreen-Automation-Portal  (2026-11-27)

## Corpus Check
- 249 files · ~200,232 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1949 nodes · 6405 edges · 79 communities (57 shown, 22 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 21 edges (avg confidence: 0.54)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `1754c0a3`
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
- useT
- fba-fee-tracker-view.tsx
- server.ts
- getT
- package.json
- task-form-dialog.tsx
- listing-sheet.tsx
- vercel.json

## God Nodes (most connected - your core abstractions)
1. `cn()` - 204 edges
2. `createServiceClient()` - 162 edges
3. `getSession()` - 131 edges
4. `createClient()` - 95 edges
5. `useT()` - 87 edges
6. `assertItemAccess()` - 49 edges
7. `Button()` - 44 edges
8. `getT()` - 32 edges
9. `getMyPermissions()` - 29 edges
10. `Skeleton()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SponsoredBrandsUploadLayout()` --calls--> `assertItemAccess()`  [EXTRACTED]
  app/(portal)/market-ops/automations/sponsored-brands-upload/layout.tsx → lib/permissions.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/trends/trends-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (79 total, 22 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.16
Nodes (40): AccessResult, assertAssigneesAllowed(), copyTaskToDates(), createTask(), deleteOccurrences(), deleteTask(), effectiveOccurrence(), getAccessibleCalendarMap() (+32 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (98): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), nextUpcomingSlot(), PpcTopUpPage(), relativeDayLabel(), statusBadgeClass() (+90 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.20
Nodes (21): accessSummary(), ManageUsersPage(), StaffMember, DirectoryEntry, TeamPage(), changeOwnPassword(), createStaffMember(), deleteStaffMember() (+13 more)

### Community 3 - "Package Dependencies (package.json)"
Cohesion: 0.08
Nodes (26): dependencies, @anthropic-ai/sdk, @base-ui/react, bcryptjs, class-variance-authority, clsx, date-holidays, @dnd-kit/core (+18 more)

### Community 4 - "Sponsored Brands Upload - Campaign Data"
Cohesion: 0.14
Nodes (24): GET(), ICONS, NotificationsPanel(), announceNotificationsChanged(), parseCount(), parseList(), useNotifications(), usePoll() (+16 more)

### Community 5 - "shadcn/ui Component Registry Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 6 - "PPC Schedule AI Import"
Cohesion: 0.07
Nodes (80): AdsBulkGeneratorPage(), PriorityBadge(), priorityBadgeClass(), StaffProfileView(), TaskSubmit, createBrand(), createKeywordTheme(), createVideoAsset() (+72 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.07
Nodes (23): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, bulkCampaignUpload, calendar, defineNavItem(), fbaFeeTracker (+15 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.05
Nodes (75): RegionPicker(), RegionTag(), applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PriceType (+67 more)

### Community 10 - "utils.ts"
Cohesion: 0.06
Nodes (58): POST(), WorkflowDiagram(), DeleteFileDialog(), fromForm(), LANG_KEYS, Save, SaveFooter(), Section (+50 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.13
Nodes (18): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+10 more)

### Community 13 - "Root Layout"
Cohesion: 0.22
Nodes (11): inter, metadata, RootLayout(), LoginPage(), OrgChartPage(), CORE_VALUES, CoreValue, CoreValues() (+3 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.05
Nodes (39): Adding a Layer-1 group, Adding a new staff member, Adding a page to an existing group, Adding an API route, Ads Bulk Generator tables, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Architecture, Auth System (+31 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.07
Nodes (66): PasswordField(), SettingsPage(), JobRoleEditor(), DashboardLink(), BroadcastButton(), AccountSelect(), DepartmentDialog(), KIND_LABELS (+58 more)

### Community 25 - "projects.ts"
Cohesion: 0.08
Nodes (44): BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, budgetFor(), POST(), AD_GROUP_MEDIA (+36 more)

### Community 26 - "page.tsx"
Cohesion: 0.08
Nodes (39): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+31 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.18
Nodes (17): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+9 more)

### Community 42 - "projects.ts"
Cohesion: 0.15
Nodes (24): DeleteScopeDialog(), SCOPE_OPTIONS, NameCalendarDialog(), ComposeDialog(), MODE_LABEL, SendResult, splitAddresses(), BulkNotesDialog() (+16 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.12
Nodes (28): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+20 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (58): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+50 more)

### Community 45 - "mail.ts"
Cohesion: 0.05
Nodes (79): ComposeDialogProps, CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, viewKey(), ThreadView() (+71 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.17
Nodes (19): Row, AsinBsrHistory, BsrAlert, BsrSnapshot, BsrSyncRun, daysBefore(), getAsinBsrHistory(), getTrendsOverview() (+11 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.26
Nodes (13): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+5 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.18
Nodes (15): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), Partner, FACTORY_FIELDS, FORWARDER_FIELDS (+7 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.06
Nodes (65): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+57 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.23
Nodes (8): SponsoredBrandsUploadLayout(), sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), NAV_GROUPS, SUBGROUP_LABELS

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.07
Nodes (31): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), TrendsLayout() (+23 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.11
Nodes (52): CalendarSidebar(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), SearchResults() (+44 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.13
Nodes (30): imagesMissing(), Row, ListingCard(), LengthBar(), ListingSheet(), Align, BulletRatio(), Count() (+22 more)

### Community 56 - "session.ts"
Cohesion: 0.23
Nodes (13): POST(), POST(), toLocale(), setLocaleCookie(), toRole(), clearSessionCookie(), getSecretKey(), SessionPayload (+5 more)

### Community 57 - "page.tsx"
Cohesion: 0.12
Nodes (14): Option, ChatPanel(), markdownComponents, PageHeader(), formatWhen(), TaskUpdates(), Tab, Button() (+6 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.20
Nodes (17): BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, getFbaFeeOverview(), getSkuFeeHistory() (+9 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.09
Nodes (34): SearchableSelect(), CharCount(), AddSkillDialog(), LevelBadge(), LevelFilter, LevelPicker(), skillText(), StaffSkillsView() (+26 more)

### Community 60 - "nav.ts"
Cohesion: 0.10
Nodes (33): ActionResult, BrandLibraryItem, BrandLibrarySection(), UPLOADABLE_COUNTRIES, UploadResponse, Asset, Block, Brand (+25 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.24
Nodes (8): BANDS, compareRows(), Filter, ListingScoreView(), OPPORTUNITIES, SORT_VALUE, ViewMode, relativeTime()

### Community 62 - "page.tsx"
Cohesion: 0.10
Nodes (42): AddPriceDialog(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), ProductsView(), addProductPrice(), cleanDetails() (+34 more)

### Community 63 - "build.ts"
Cohesion: 0.16
Nodes (17): Banded, expectedFbaFee(), FeeInput, fromRows(), incremental(), IncrementalRate, priceBandOf(), RateTables (+9 more)

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.15
Nodes (20): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+12 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.22
Nodes (14): createSkill(), Result, setStaffSkillLevel(), StaffSkillsView, tr(), Vars, Skill, SKILL_LEVEL_BADGE (+6 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.10
Nodes (34): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Step, Block, BlockMode (+26 more)

### Community 67 - "layout.tsx"
Cohesion: 0.20
Nodes (13): I18nContext, I18nProvider(), useI18n(), en, zh, DICTIONARIES, createTranslator(), DeepStrings (+5 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.18
Nodes (18): bulkImportListingNotes(), getListingDetail(), getListingScoreOverview(), ListingNotesInput, ListingScoreOverview, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+10 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.13
Nodes (33): workflowAccess(), GET(), POST(), POST(), DashboardPage(), PortalLayout(), ManageAccessDialog(), PageGuideButton() (+25 more)

### Community 70 - "nav.tsx"
Cohesion: 0.21
Nodes (16): LanguageCard(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue(), useDayLabel(), useNotificationText() (+8 more)

### Community 71 - "useT"
Cohesion: 0.15
Nodes (13): devDependencies, eslint, eslint-config-next, tailwindcss, @tailwindcss/postcss, tsx, @types/bcryptjs, @types/mailparser (+5 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.16
Nodes (21): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+13 more)

### Community 73 - "server.ts"
Cohesion: 0.29
Nodes (7): FeeAlert, ALERT_CAUSES, ALERT_KIND_LABELS, ALERT_KINDS, ALERT_STATUS_LABELS, AlertCause, AlertKind

### Community 74 - "getT"
Cohesion: 0.50
Nodes (4): EXCLUDED, getHolidayTasks(), getInstances(), HOLIDAY_COUNTRIES

### Community 75 - "package.json"
Cohesion: 0.22
Nodes (8): name, private, scripts, build, dev, lint, start, version

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.13
Nodes (27): DayTasksDialog(), Result, TaskFormDialog(), WEEKDAY_FULL, WEEKDAY_SHORT, PingButton(), AccessibleCalendar, CalendarSummary (+19 more)

### Community 78 - "listing-sheet.tsx"
Cohesion: 0.09
Nodes (31): AlertActions(), AlertChange(), AlertHeading(), asImages(), asStrings(), BulletDiff(), imageId(), ImageRow() (+23 more)

## Knowledge Gaps
- **369 isolated node(s):** `StaffMember`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem`, `Step` (+364 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **22 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `PPC Top-Up Automation`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `sp-api.ts`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `fba-fee-tracker.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `getStaffDirectory`, `page.tsx`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `dashboard-access-grid.tsx`, `alert-change.tsx`, `staff-drilldown.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `listing-sheet.tsx`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **Why does `getSession()` connect `staff-drilldown.tsx` to `calendar.ts`, `PPC Top-Up Automation`, `Auth & Staff Management`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `sp-api.ts`, `projects.ts`, `page.tsx`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `server.ts`, `permissions.ts`, `fba-fee-calculator.ts`, `session.ts`, `fba-fee-tracker-constants.ts`, `page.tsx`, `marketplaces.ts`, `listing-score.ts`, `task-form-dialog.tsx`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `PPC Schedule AI Import` to `calendar.ts`, `PPC Top-Up Automation`, `marketplaces.ts`, `listing-score.ts`, `staff-drilldown.tsx`, `Sponsored Brands Upload - Campaign Data`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `task-form-dialog.tsx`, `page-header.tsx`, `buildVideoBulk.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `sp-api.ts`, `fba-fee-tracker-constants.ts`, `page.tsx`?**
  _High betweenness centrality (0.053) - this node is a cross-community bridge._
- **What connects `StaffMember`, `SCOPE_CURRENCY`, `ActionResult` to the rest of the system?**
  _372 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05202135774218154 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `Sponsored Brands Upload - Campaign Data` be split into smaller, more focused modules?**
  _Cohesion score 0.14482758620689656 - nodes in this community are weakly interconnected._