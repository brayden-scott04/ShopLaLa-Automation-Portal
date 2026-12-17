# Graph Report - LaLaGreen-Automation-Portal  (2026-12-11)

## Corpus Check
- 328 files · ~284,918 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2683 nodes · 9313 edges · 113 communities (90 shown, 23 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a45301d5`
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
- shared.tsx
- staff-drilldown.tsx
- import-templates.ts
- price-list-import.tsx
- marketplaces.ts
- partners.ts
- trends-view.tsx
- permissions.ts
- task-form-dialog.tsx
- chart.tsx
- getMailImage
- use-persisted-state.ts
- LaLaGreen Automation Portal — Developer Guide
- price-change-plans.ts
- Auth System
- nav.tsx
- sourcing-template.ts
- layout.tsx
- core-values.tsx
- sku-grouping.ts
- Navigation & Adding a Page

## God Nodes (most connected - your core abstractions)
1. `cn()` - 295 edges
2. `createServiceClient()` - 226 edges
3. `getSession()` - 170 edges
4. `useT()` - 150 edges
5. `createClient()` - 103 edges
6. `requireItemEdit()` - 71 edges
7. `Button()` - 61 edges
8. `useCanEdit()` - 58 edges
9. `assertItemAccess()` - 56 edges
10. `getT()` - 55 edges

## Surprising Connections (you probably didn't know these)
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/dashboard/profit-analytics/page.tsx → lib/utils.ts
- `SearchableSelect()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/ads-bulk-generator/searchable-select.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `SortTh()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/fba-fee-tracker/fba-fee-tracker-view.tsx → lib/utils.ts
- `StatTile()` --calls--> `cn()`  [EXTRACTED]
  app/(portal)/market-ops/automations/search-terms/search-terms-view.tsx → lib/utils.ts

## Import Cycles
- None detected.

## Communities (113 total, 23 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.16
Nodes (21): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+13 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (99): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), LocalSlot(), localZoneAbbr(), MarketplaceClock(), nextUpcomingSlot() (+91 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.16
Nodes (45): AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createTask(), deleteCalendar(), deleteOccurrences() (+37 more)

### Community 3 - "Package Dependencies (package.json)"
Cohesion: 0.04
Nodes (47): dependencies, @anthropic-ai/sdk, @base-ui/react, bcryptjs, class-variance-authority, clsx, date-holidays, @dnd-kit/core (+39 more)

### Community 4 - "Sponsored Brands Upload - Campaign Data"
Cohesion: 0.12
Nodes (20): InlineReply(), InlineReplyHandle, InlineReplyProps, MODES, ReplyDraft, SendResult, splitAddresses(), COLORS (+12 more)

### Community 5 - "shadcn/ui Component Registry Config"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 6 - "PPC Schedule AI Import"
Cohesion: 0.09
Nodes (26): MarketplaceOptions(), formatPrice(), MasterListPage(), matchesRegion(), PullFromAmazonSheet(), PullResult, RegionFilter, RegionPicker() (+18 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.06
Nodes (30): PriceListPage(), OrgChartPage(), PageHeader(), PlaceholderPage(), ProductsView(), adsBulkGenerator, advertisements, BASE_PATHS (+22 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.22
Nodes (19): StaffDrilldown(), Tab, compareProfileTasks(), StaffProfileView(), addFunctionalManager(), addTeamMember(), createTeam(), friendlyError() (+11 more)

### Community 10 - "utils.ts"
Cohesion: 0.10
Nodes (36): WorkflowDiagram(), DeleteFileDialog(), TeamEditDialog(), UploadDialog(), EditStepButton(), FileList(), fill(), Segmented() (+28 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.21
Nodes (16): ICONS, NotificationsPanel(), announceNotificationsChanged(), parseCount(), parseList(), useNotifications(), usePoll(), useUnreadCount() (+8 more)

### Community 13 - "Root Layout"
Cohesion: 0.19
Nodes (18): BulkDimsResult, bulkUpdateTrueDims(), daysBefore(), DimsInput, DimsJson, FbaFeeOverview, getFbaFeeOverview(), getSkuFeeHistory() (+10 more)

### Community 14 - "Root Redirect Page"
Cohesion: 0.16
Nodes (17): Banded, expectedFbaFee(), FeeInput, fromRows(), incremental(), IncrementalRate, priceBandOf(), RateTables (+9 more)

### Community 15 - "ESLint Config"
Cohesion: 0.40
Nodes (4): eslintConfig, I18N_ENFORCED, SHOWN, shownStrings

### Community 23 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.08
Nodes (26): Ads Bulk Generator tables, Calendar recurrence (`/others/calendar`), Company Inbox blocklist (`mail_blocked_senders`), Database (Supabase), Excel upload templates ("Download template"), FBA Fee Tracker tables, Feedback (`feedback`, `feedback_events`), Launch Checklist (`launch_products`, `launch_steps`) (+18 more)

### Community 24 - "sp-api.ts"
Cohesion: 0.09
Nodes (53): AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog(), PersonRow() (+45 more)

### Community 25 - "projects.ts"
Cohesion: 0.10
Nodes (25): ManageAccessDialog(), Result, WEEKDAY_FULL, WEEKDAY_SHORT, PingButton(), AccessibleCalendar, CalendarMember, CalendarSummary (+17 more)

### Community 26 - "page.tsx"
Cohesion: 0.07
Nodes (77): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, wrapToDay(), ZoneSelect(), rangesOnDate() (+69 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.13
Nodes (19): inter, metadata, I18nContext, I18nProvider(), useI18n(), Locale, LOCALE_LABELS, LOCALE_TAGS (+11 more)

### Community 42 - "projects.ts"
Cohesion: 0.14
Nodes (18): GET(), workflowAccess(), GET(), POST(), sourcingAccess(), GET(), GET(), PortalLayout() (+10 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.09
Nodes (58): CalendarSidebar(), useCanEdit(), LaunchChecklist(), PhaseCard(), Props, StepEditor(), StepRow(), LaunchChecklistView() (+50 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (58): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+50 more)

### Community 45 - "mail.ts"
Cohesion: 0.10
Nodes (35): GET(), STATUS, cachedRecentEnvelopes(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findSentMailbox(), findTrashMailbox() (+27 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.12
Nodes (43): LoginPage(), archiveSourcing(), clip(), deleteQuote(), deleteSourcingProduct(), deleteSupplier(), deleteUnusedPhotos(), fileNames() (+35 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.12
Nodes (28): ExcelBody(), WorkbookImportSupplier, compareKey(), comparisonGroups(), isMissing(), MergeKey, SupplierFields, blankQuote() (+20 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.14
Nodes (23): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+15 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.17
Nodes (27): addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku(), detectColumnHeuristically(), detectColumnWithAi() (+19 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.19
Nodes (16): UpcomingPanel(), WEEKDAY_INITIALS, YearView(), changeLine(), dayLabel(), NotificationText, timeText(), timeValue() (+8 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (24): IncomingCampaign, POST(), BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow() (+16 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (39): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SearchTermsLayout() (+31 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.12
Nodes (28): ManageUsersPage(), DefaultPageCard(), LanguageCard(), PasswordField(), SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage() (+20 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.18
Nodes (24): WeekView(), CalendarPage(), isViewMode(), monthAnchor(), rangeFor(), VIEW_OPTIONS, ViewMode, createCalendar() (+16 more)

### Community 56 - "session.ts"
Cohesion: 0.26
Nodes (13): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, TaskCard(), isUninvolved() (+5 more)

### Community 57 - "page.tsx"
Cohesion: 0.20
Nodes (19): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), requireView() (+11 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.19
Nodes (19): daysBefore(), formatDay(), Period, PERIODS, PriceHistoryPanel(), rangeLine(), ActivePlan(), formatWhen() (+11 more)

### Community 59 - "page-header.tsx"
Cohesion: 0.08
Nodes (36): DownloadTemplateButton(), TemplateHint(), PriorityChip(), Flag(), SummaryTile(), AlertDialogMedia(), AlertDialogOverlay(), Avatar() (+28 more)

### Community 60 - "nav.ts"
Cohesion: 0.11
Nodes (26): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+18 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.16
Nodes (20): PriceListDetail(), AddSkuDialog(), DownloadTemplateLink(), compute(), Computed, ExchangeRateControl(), Filter, FILTERS (+12 more)

### Community 62 - "page.tsx"
Cohesion: 0.08
Nodes (50): AddPriceDialog(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), addProductPrice(), cleanDetails(), cleanPrice() (+42 more)

### Community 63 - "build.ts"
Cohesion: 0.29
Nodes (7): FeeAlert, ALERT_CAUSES, ALERT_KIND_LABELS, ALERT_KINDS, ALERT_STATUS_LABELS, AlertCause, AlertKind

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.12
Nodes (24): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+16 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.10
Nodes (30): ActionResult, BrandLibraryItem, STEPS, WizardStep, AssetsSection(), BrandsSection(), COUNTRIES, DeleteConfirm() (+22 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.11
Nodes (39): DeleteScopeDialog(), SCOPE_OPTIONS, NameCalendarDialog(), ACCOUNT_NAMES, markdownComponents, Factory, PingCandidate, PingResult (+31 more)

### Community 67 - "layout.tsx"
Cohesion: 0.11
Nodes (35): isoDaysAgo(), pct(), ProductFilter, relativeTime(), Row, SearchTermsView(), SortKey, SortTh() (+27 more)

### Community 68 - "listing-score.ts"
Cohesion: 0.19
Nodes (26): createBrand(), createKeywordTheme(), createVideoAsset(), deleteBrand(), deleteKeywordTheme(), deleteKeywordThemes(), deletePreset(), deleteProduct() (+18 more)

### Community 69 - "staff-drilldown.tsx"
Cohesion: 0.18
Nodes (18): analyzeBulkPriceImport(), ColumnDetectSchema, ColumnMapping, detectColumnHeuristically(), detectColumnWithAi(), DetectedPriceImportSheet, detectTargetColumnHeuristically(), extractRowsFromSheet() (+10 more)

### Community 70 - "nav.tsx"
Cohesion: 0.11
Nodes (33): AlertRankCell(), AsinDetail(), buildRows(), CategoryRank, Delta(), Filter, KIND_SEVERITY, rankText() (+25 more)

### Community 71 - "pricing-update.ts"
Cohesion: 0.13
Nodes (20): IMAGE_KINDS, POST(), emptyQuoteFields(), FILE_KINDS, isQuoteStatus(), isWorkbookName(), parseRefs(), QUOTE_FIELD_COLUMNS (+12 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.14
Nodes (27): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+19 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.17
Nodes (27): addTaskUpdate(), AssigneeDiff, AssigneeRow, assigneesFor(), createTrackedTask(), deleteTrackedTask(), editTaskUpdate(), insertUpdate() (+19 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.13
Nodes (20): BlockedSendersDialog(), formatDay(), CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey() (+12 more)

### Community 75 - "session.ts"
Cohesion: 0.11
Nodes (32): AccessRow(), accessSummary(), EMPTY_ACCESS, StaffMember, changeOwnPassword(), createStaffMember(), deleteStaffMember(), listStaff() (+24 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.11
Nodes (27): Option, SearchableSelect(), blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock() (+19 more)

### Community 77 - "page.tsx"
Cohesion: 0.13
Nodes (27): addPriceListSku(), CostRow, getPriceList(), getSkuPriceHistory(), importPriceList(), listSkuPricePlans(), loadStoredRanges(), MergedRange (+19 more)

### Community 78 - "devDependencies"
Cohesion: 0.60
Nodes (5): POST(), toLocale(), setLocaleCookie(), setSessionCookie(), signSession()

### Community 79 - "price-change-plans.ts"
Cohesion: 0.13
Nodes (28): budgetFor(), POST(), AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile (+20 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.12
Nodes (32): fetchSkuDetail(), fetchSkuPricing(), requireStaff(), marketplace, asNumber(), callSpApi(), callSpApiJson(), chunk() (+24 more)

### Community 82 - "package.json"
Cohesion: 0.08
Nodes (41): RFC-5322, blockTargetOf(), buildRawMessage(), cachedFetchMessages(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText() (+33 more)

### Community 83 - "nav.tsx"
Cohesion: 0.06
Nodes (74): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+66 more)

### Community 84 - "devDependencies"
Cohesion: 0.12
Nodes (28): POST(), GET(), SkillsOverviewPage(), PageGuideButton(), sendBroadcast(), countUnread(), getUnreadNotificationCount(), listNotifications() (+20 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.09
Nodes (61): HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText(), CoverageBar(), PersonChip(), SkillDetailView() (+53 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.07
Nodes (48): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), Block, BlockMode, newBlock() (+40 more)

### Community 89 - "session.ts"
Cohesion: 0.26
Nodes (6): ChatPanel(), sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool()

### Community 91 - "listing-table.tsx"
Cohesion: 0.11
Nodes (34): FeedbackPage(), CategoryPill(), DATE_TIME, FeedbackList(), FeedbackRow(), StatusFilter, FeedbackWidget(), listeners (+26 more)

### Community 92 - "shared.tsx"
Cohesion: 0.25
Nodes (10): InfoRow(), ProductDetail(), ProductDialog(), ConfirmDialog(), fileUrl(), quotePhotoSrc(), SourcingImg(), SourcingView() (+2 more)

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.17
Nodes (17): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, BaseCampaignInput, budgetFor() (+9 more)

### Community 94 - "import-templates.ts"
Cohesion: 0.20
Nodes (16): bulkImportListingNotes(), BulkNotesResult, getListingDetail(), getListingScoreOverview(), ListingNotesInput, NOTE_COLUMN_LABELS, NoteColumn, noteColumnFor() (+8 more)

### Community 95 - "price-list-import.tsx"
Cohesion: 0.20
Nodes (9): ActivePlanRef, ExchangeRate, Flexibility, PriceChange, PriceHistory, PriceHistoryPoint, PriceListData, VARIABLE_RATE (+1 more)

### Community 96 - "marketplaces.ts"
Cohesion: 0.14
Nodes (22): GET(), FlexibilityHint(), FLEXIBILITY_HELP, FLEXIBILITY_OPTIONS, cellText(), IMPORT_COLUMNS, ImportColumn, ImportField (+14 more)

### Community 97 - "partners.ts"
Cohesion: 0.27
Nodes (16): BrandLibrarySection(), AdsBulkGeneratorPage(), Step, createBrandLogo(), createStoreUrl(), deleteBrandLogo(), deletePdpPreset(), deleteStoreUrl() (+8 more)

### Community 98 - "trends-view.tsx"
Cohesion: 0.15
Nodes (21): FactoryDialog(), FactoryForm(), QuoteDialog(), QuoteForm(), WIDE_FIELDS, ExcelViewer(), Column, FactoryCard() (+13 more)

### Community 99 - "permissions.ts"
Cohesion: 0.25
Nodes (9): Home(), getDefaultPageSettings(), landingChoices(), FIXED_HREFS, FIXED_LANDING_PAGES, navItemForPath(), resolveLandingPath(), NAV_GROUPS (+1 more)

### Community 100 - "task-form-dialog.tsx"
Cohesion: 0.25
Nodes (19): formatDate(), SearchResults(), Section(), toResult(), TaskFormDialog(), MONTH_WEEK_OPTIONS, addDays(), addMonths() (+11 more)

### Community 101 - "chart.tsx"
Cohesion: 0.23
Nodes (11): ChartContainer(), ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), INITIAL_DIMENSION, THEMES (+3 more)

### Community 102 - "getMailImage"
Cohesion: 0.22
Nodes (9): DashboardPage(), BroadcastButton(), BroadcastCandidate, UpcomingEvent, UpcomingTask, calendar, ppcTopUp, tasks (+1 more)

### Community 103 - "use-persisted-state.ts"
Cohesion: 0.24
Nodes (13): SourcingProductInput, SourcingRef, cellText(), normalizeHeader(), parseLinkCell(), parsePriority(), parseSourcingMatrix(), requestKey() (+5 more)

### Community 104 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.18
Nodes (10): Architecture, Default page (`staff.default_page`), graphify, Internationalization (English / 中文), Key Conventions, Key File Reference, LaLaGreen Automation Portal — Developer Guide, Page Header Component (+2 more)

### Community 105 - "price-change-plans.ts"
Cohesion: 0.30
Nodes (11): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PricePlan, requirePageEdit(), requirePlanAccess() (+3 more)

### Community 106 - "Auth System"
Cohesion: 0.22
Nodes (9): Adding a new staff member, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Auth System, Environment variables, How it works, Login flow, Page access levels (view-only vs edit), Public routes (no auth required) (+1 more)

### Community 107 - "nav.tsx"
Cohesion: 0.29
Nodes (9): deleteWorkflowFile(), getWorkflow(), requireEditor(), requireViewer(), Result, saveWorkflowContent(), SECTION, workflowContentSchema (+1 more)

### Community 108 - "sourcing-template.ts"
Cohesion: 0.42
Nodes (8): SOURCING_IMPORT_COLUMNS, buildSourcingTemplate(), EXAMPLE_ROWS, fill(), headerLabel(), PRIORITY_HELP, RULES, styleHeader()

### Community 109 - "layout.tsx"
Cohesion: 0.43
Nodes (6): listeners, memory, readRaw(), subscribe(), usePersistedState(), writeRaw()

### Community 110 - "core-values.tsx"
Cohesion: 0.33
Nodes (6): RootLayout(), CORE_VALUES, CoreValue, CoreValues(), getLocale(), getMessages()

### Community 111 - "sku-grouping.ts"
Cohesion: 0.47
Nodes (4): InsertionPlan, naturalCompare(), planInsertions(), skuPrefix()

### Community 112 - "Navigation & Adding a Page"
Cohesion: 0.50
Nodes (4): Adding a Layer-1 group, Adding a page to an existing group, Adding an API route, Navigation & Adding a Page

## Knowledge Gaps
- **467 isolated node(s):** `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY`, `ActionResult`, `BrandLibraryItem` (+462 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **23 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Sponsored Brands Upload - Campaign Data`, `product-block.tsx`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `sp-api.ts`, `projects.ts`, `page.tsx`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `fba-fee-calculator.ts`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `fba-fee-calculator.ts`, `nav.tsx`, `devDependencies`, `CalendarSummary`, `package.json`, `session.ts`, `listing-table.tsx`, `shared.tsx`, `marketplaces.ts`, `partners.ts`, `trends-view.tsx`, `task-form-dialog.tsx`, `chart.tsx`, `getMailImage`?**
  _High betweenness centrality (0.151) - this node is a cross-community bridge._
- **Why does `getSession()` connect `devDependencies` to `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page.tsx`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `server.ts`, `permissions.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `page.tsx`, `page.tsx`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `price-change-plans.ts`, `restoreMailImpl`, `package.json`, `CalendarSummary`, `session.ts`, `listing-table.tsx`, `staff-drilldown.tsx`, `import-templates.ts`, `marketplaces.ts`, `partners.ts`, `permissions.ts`, `getMailImage`, `price-change-plans.ts`, `nav.tsx`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `PPC Top-Up Automation`, `Auth & Staff Management`, `monday.com Dashboards — Comprehensive Reference`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `page.tsx`, `projects.ts`, `tabs.tsx`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `getStaffDirectory`, `page.tsx`, `page.tsx`, `layout.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page.tsx`, `devDependencies`, `CalendarSummary`, `listing-table.tsx`, `import-templates.ts`, `partners.ts`, `price-change-plans.ts`, `nav.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _470 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05232106815711846 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._
- **Should `Sponsored Brands Upload - Campaign Data` be split into smaller, more focused modules?**
  _Cohesion score 0.1225296442687747 - nodes in this community are weakly interconnected._