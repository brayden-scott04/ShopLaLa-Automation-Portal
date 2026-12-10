# Graph Report - LaLaGreen-Automation-Portal  (2026-12-10)

## Corpus Check
- 328 files · ~284,861 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 2682 nodes · 9310 edges · 118 communities (90 shown, 28 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 31 edges (avg confidence: 0.53)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4702ca5e`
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
- page.tsx
- page.tsx
- page.tsx
- page.tsx
- page.tsx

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

## Communities (118 total, 28 thin omitted)

### Community 0 - "calendar.ts"
Cohesion: 0.16
Nodes (21): buildRows(), DimsDiff(), dimsText(), FbaFeeTrackerView(), Filter, money(), num(), pct() (+13 more)

### Community 1 - "PPC Top-Up Automation"
Cohesion: 0.05
Nodes (99): GET(), AcosScheduleCard(), isManualTopUpFuture(), LiveProjectionCard(), LocalSlot(), localZoneAbbr(), MarketplaceClock(), nextUpcomingSlot() (+91 more)

### Community 2 - "Auth & Staff Management"
Cohesion: 0.14
Nodes (51): AccessResult, addCalendarMember(), addCalendarMembers(), assertAssigneesAllowed(), copyTaskToDates(), createTask(), deleteCalendar(), deleteOccurrences() (+43 more)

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
Cohesion: 0.16
Nodes (24): wrapToDay(), browserZone(), DayRow(), WorkScheduleCard(), Switch(), getMyWorkSchedule(), getTeamSchedules(), getWorkSchedule() (+16 more)

### Community 7 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 8 - "product-block.tsx"
Cohesion: 0.09
Nodes (18): PlaceholderPage(), adsBulkGenerator, advertisements, BASE_PATHS, defineNavItem(), finance, goalVsPerformance, inventory (+10 more)

### Community 9 - "monday.com Dashboards — Comprehensive Reference"
Cohesion: 0.25
Nodes (19): compareProfileTasks(), NewTeamDialog(), PersonChip(), StaffProfileView(), TaskPriorityPill(), addFunctionalManager(), addTeamMember(), createTeam() (+11 more)

### Community 10 - "utils.ts"
Cohesion: 0.08
Nodes (45): WorkflowDiagram(), DeleteFileDialog(), TeamEditDialog(), UploadDialog(), EditStepButton(), FileList(), fill(), Segmented() (+37 more)

### Community 11 - "Sponsored Brands Bulk XLSX Builder"
Cohesion: 0.14
Nodes (24): GET(), ICONS, NotificationsPanel(), announceNotificationsChanged(), parseCount(), parseList(), useNotifications(), usePoll() (+16 more)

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
Cohesion: 0.07
Nodes (65): OrgChartPage(), AccountSelect(), DepartmentDialog(), KIND_LABELS, knownLocations(), LabelsDialog(), NodeDialog(), PeopleDialog() (+57 more)

### Community 25 - "projects.ts"
Cohesion: 0.14
Nodes (17): Result, AccessibleCalendar, CalendarSummary, CalendarTask, TaskInput, TaskUpdate, CalendarRole, FIXED_CALENDAR_COLORS (+9 more)

### Community 26 - "page.tsx"
Cohesion: 0.09
Nodes (54): BarLegend(), DayBar(), HourAxis(), Hours(), MinuteRange, ZoneSelect(), MiniStat(), rangesOnDate() (+46 more)

### Community 27 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 41 - "build.ts"
Cohesion: 0.13
Nodes (25): inter, metadata, LanguageCard(), EventLine(), changeLine(), dayLabel(), NotificationText, timeText() (+17 more)

### Community 42 - "projects.ts"
Cohesion: 0.25
Nodes (12): workflowAccess(), GET(), POST(), sourcingAccess(), GET(), GET(), POST(), requireViewer() (+4 more)

### Community 43 - "tabs.tsx"
Cohesion: 0.14
Nodes (30): CalendarSidebar(), useCanEdit(), PhaseCard(), Props, StepEditor(), StepRow(), LaunchChecklistView(), LaunchTab (+22 more)

### Community 44 - "page-header.tsx"
Cohesion: 0.07
Nodes (58): FeeBreakdownBody(), money(), moneyIn(), ProfitAnalyticsPage(), RANGES, relativeTime(), SCOPE_CURRENCY, SCOPES (+50 more)

### Community 45 - "mail.ts"
Cohesion: 0.10
Nodes (34): blockTargetOf(), cachedFetchMessages(), connectionErrorMessage(), dropPooled(), envelopeSenders(), findTrashMailbox(), folderPath(), getMailMessageImpl() (+26 more)

### Community 46 - "buildVideoBulk.ts"
Cohesion: 0.12
Nodes (44): LoginPage(), archiveSourcing(), clip(), deleteQuote(), deleteSupplier(), deleteUnusedPhotos(), fileNames(), getSourcingProduct() (+36 more)

### Community 47 - "skeleton.tsx"
Cohesion: 0.10
Nodes (32): cellName(), ExcelBody(), ExcelViewer(), SheetGrid(), WorkbookImportSupplier, compareKey(), comparisonGroups(), isMissing() (+24 more)

### Community 48 - "fba-fee-tracker.ts"
Cohesion: 0.15
Nodes (22): foldKey(), foldListeners, initials(), isActive(), memoryPins, NavGroupSection(), NavLeaf(), parseFolds() (+14 more)

### Community 49 - "product-block.tsx"
Cohesion: 0.15
Nodes (30): RegionPicker(), RegionTag(), addRegionsTo(), addSkus(), addSkusGrouped(), ColumnDetectSchema, ColumnMapping, deleteSku() (+22 more)

### Community 50 - "fba-fee-calculator.ts"
Cohesion: 0.15
Nodes (28): LaunchChecklist(), Factory, LaunchProductDialog(), ProductForm(), asinsFor(), clip(), createLaunchProduct(), deleteLaunchProduct() (+20 more)

### Community 51 - "server.ts"
Cohesion: 0.13
Nodes (23): IncomingCampaign, BrandCampaignInput, budgetFor(), buildBrandBulk(), COL, dedupeKeywords(), emptyRow(), MATCH_LABEL (+15 more)

### Community 52 - "permissions.ts"
Cohesion: 0.08
Nodes (30): GoalVsPerformanceLayout(), ProfitAnalyticsLayout(), AdvertisementsLayout(), AdsBulkGeneratorLayout(), FbaFeeTrackerLayout(), PpcTopUpLayout(), PriceChangePlansLayout(), SearchTermsLayout() (+22 more)

### Community 53 - "fba-fee-calculator.ts"
Cohesion: 0.14
Nodes (21): ManageUsersPage(), DefaultPageCard(), PasswordField(), SettingsPage(), DirectoryEntry, JobRoleEditor(), TeamPage(), ViewOnlyBadge() (+13 more)

### Community 54 - "getStaffDirectory"
Cohesion: 0.11
Nodes (52): DayTasksDialog(), DayView(), layoutWeekRibbons(), MonthGrid(), RibbonCell, WEEKDAY_LABELS, formatDate(), SearchResults() (+44 more)

### Community 56 - "session.ts"
Cohesion: 0.14
Nodes (13): Option, SearchableSelect(), ChatPanel(), markdownComponents, TaskFormInner(), todayLocal(), CharCount(), formatWhen() (+5 more)

### Community 57 - "page.tsx"
Cohesion: 0.23
Nodes (17): addBlockedSender(), checkAddress(), clipNote(), duplicateError(), listBlockedSenders(), removeBlockedSender(), requireEdit(), requireView() (+9 more)

### Community 58 - "fba-fee-tracker-constants.ts"
Cohesion: 0.39
Nodes (7): daysBefore(), formatDay(), Period, PERIODS, PriceHistoryPanel(), rangeLine(), PriceHistory

### Community 59 - "page-header.tsx"
Cohesion: 0.06
Nodes (47): BrandLibrarySection(), STEPS, WizardStep, AssetsSection(), BrandsSection(), KeywordGarageSection(), PriorityChip(), ImportRequestsSheet() (+39 more)

### Community 60 - "nav.ts"
Cohesion: 0.09
Nodes (32): AcknowledgedCell(), COLUMNS, formatDate(), formatDateTime(), isBoolean(), isScope(), isSortKey(), notesTooltip() (+24 more)

### Community 61 - "marketplaces.ts"
Cohesion: 0.12
Nodes (37): ActivePlan(), formatWhen(), parseMoney(), PlansMini(), PriceListDetail(), ProfitFigures(), ProfitTile(), RangeEditor() (+29 more)

### Community 62 - "page.tsx"
Cohesion: 0.10
Nodes (44): AddPriceDialog(), DetailSelect(), formatPercent(), ImportPricesSheet(), PriceCell(), PriceRow(), ProductsView(), addProductPrice() (+36 more)

### Community 63 - "build.ts"
Cohesion: 0.29
Nodes (7): FeeAlert, ALERT_CAUSES, ALERT_KIND_LABELS, ALERT_KINDS, ALERT_STATUS_LABELS, AlertCause, AlertKind

### Community 64 - "dashboard-access-grid.tsx"
Cohesion: 0.20
Nodes (13): AccessItem, DashboardAccessGrid(), Layout, layoutKey(), layoutListeners, memoryLayouts, parseLayout(), readLayout() (+5 more)

### Community 65 - "marketplaces.ts"
Cohesion: 0.17
Nodes (19): ActionResult, BrandLibraryItem, COUNTRIES, DeleteConfirm(), DownloadTemplateButton(), DownloadSourcingTemplate(), Button(), buttonVariants (+11 more)

### Community 66 - "alert-change.tsx"
Cohesion: 0.19
Nodes (20): DeleteScopeDialog(), SCOPE_OPTIONS, NameCalendarDialog(), ACCOUNT_NAMES, BlockedSendersDialog(), formatDay(), PingButton(), PingCandidate (+12 more)

### Community 67 - "layout.tsx"
Cohesion: 0.10
Nodes (37): isoDaysAgo(), pct(), ProductFilter, relativeTime(), Row, SearchTermsView(), SortKey, SortTh() (+29 more)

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
Nodes (20): IMAGE_KINDS, POST(), FactoryForm(), emptySupplierFields(), FILE_KINDS, isQuoteStatus(), isWorkbookName(), QUOTE_FIELD_COLUMNS (+12 more)

### Community 72 - "fba-fee-tracker-view.tsx"
Cohesion: 0.12
Nodes (28): PartnerGrid(), PartnersView(), pricesHref(), Row, withField(), cleanShortName(), createPartner(), deletePartner() (+20 more)

### Community 73 - "task-form-dialog.tsx"
Cohesion: 0.19
Nodes (28): addTaskUpdate(), AssigneeDiff, AssigneeRow, assigneesFor(), createTrackedTask(), deleteTrackedTask(), editTaskUpdate(), insertUpdate() (+20 more)

### Community 74 - "page-header.tsx"
Cohesion: 0.15
Nodes (18): CompanyInboxPage(), FOLDER_OPTIONS, formatDate(), MAIL_ACTIONS, Notice, threadKey(), viewKey(), listMailAccounts() (+10 more)

### Community 75 - "session.ts"
Cohesion: 0.10
Nodes (37): AccessRow(), accessSummary(), EMPTY_ACCESS, StaffMember, changeOwnPassword(), createStaffMember(), deleteStaffMember(), getDefaultPageSettings() (+29 more)

### Community 76 - "task-form-dialog.tsx"
Cohesion: 0.08
Nodes (41): blockIssues(), BlockSummary, buildCampaigns(), buildName(), Campaign, campaignCountForBlock(), distributeKeywords(), shuffle() (+33 more)

### Community 77 - "page.tsx"
Cohesion: 0.13
Nodes (27): addPriceListSku(), CostRow, getPriceList(), getSkuPriceHistory(), importPriceList(), listSkuPricePlans(), loadStoredRanges(), MergedRange (+19 more)

### Community 78 - "devDependencies"
Cohesion: 0.23
Nodes (12): POST(), POST(), toLocale(), setLocaleCookie(), clearSessionCookie(), getSecretKey(), SessionPayload, setSessionCookie() (+4 more)

### Community 79 - "price-change-plans.ts"
Cohesion: 0.13
Nodes (28): budgetFor(), POST(), AD_GROUP_MEDIA, AD_MEDIA, AdsCountry, adsHeaders(), adsPost(), AdsProfile (+20 more)

### Community 80 - "fba-fee-calculator.ts"
Cohesion: 0.20
Nodes (11): Avatar(), AVATAR_COLORS, avatarColor(), formatThreadDate(), MessageBody(), recipientsLine(), splitQuoted(), ThreadView() (+3 more)

### Community 81 - "restoreMailImpl"
Cohesion: 0.11
Nodes (33): marketplace, MARKETPLACE_CODES, MARKETPLACE_IDS, Region, REGION_HOSTS, REGION_LABELS, asNumber(), callSpApi() (+25 more)

### Community 82 - "package.json"
Cohesion: 0.09
Nodes (34): RFC-5322, buildRawMessage(), CRLF, dedupeAddresses(), encodeHeaderText(), extractText(), fetchMessages(), findImageParts() (+26 more)

### Community 83 - "nav.tsx"
Cohesion: 0.05
Nodes (90): BANDS, compareRows(), Filter, imagesMissing(), ListingScoreView(), OPPORTUNITIES, Row, SORT_VALUE (+82 more)

### Community 84 - "devDependencies"
Cohesion: 0.11
Nodes (19): DashboardPage(), SkillsOverviewPage(), BroadcastButton(), BroadcastCandidate, UpcomingEvent, UpcomingTask, sendBroadcast(), getOrgChart() (+11 more)

### Community 86 - "CalendarSummary"
Cohesion: 0.09
Nodes (64): HistoryList(), LevelBadge(), NewBadge(), skillHref(), skillText(), CoverageBar(), PersonChip(), SkillDetailView() (+56 more)

### Community 87 - "canManageProfiles"
Cohesion: 0.35
Nodes (10): ALLOWED_STYLE_PROPS, ALLOWED_TAGS, decodeEntities(), emailHtmlToText(), escapeHtml(), sanitizeAttrs(), sanitizeEmailHtml(), sanitizeStyle() (+2 more)

### Community 88 - "package.json"
Cohesion: 0.08
Nodes (40): daysRemaining(), EditPricePlanForm(), formatDate(), formatPrice(), HistoryTable(), MarketplaceOptions(), NewBulkPricePlanSheet(), NewPricePlanSheet() (+32 more)

### Community 89 - "session.ts"
Cohesion: 0.39
Nodes (6): sendAiChatMessage(), ChatMessage, generateAssistantReply(), chatToolDefinitions, runChatTool(), SUBGROUP_LABELS

### Community 91 - "listing-table.tsx"
Cohesion: 0.11
Nodes (34): FeedbackPage(), CategoryPill(), DATE_TIME, FeedbackList(), FeedbackRow(), StatusFilter, FeedbackWidget(), listeners (+26 more)

### Community 92 - "shared.tsx"
Cohesion: 0.16
Nodes (17): InfoRow(), ProductDetail(), ProductDialog(), ProductForm(), ConfirmDialog(), Field(), fileUrl(), FormError() (+9 more)

### Community 93 - "staff-drilldown.tsx"
Cohesion: 0.17
Nodes (17): POST(), BrandRow, IncomingCampaign, ResolveErr, resolveMarketplace(), ResolveOk, BaseCampaignInput, budgetFor() (+9 more)

### Community 94 - "import-templates.ts"
Cohesion: 0.20
Nodes (14): GET(), Section, buildImportTemplate(), fill(), requiredLabel(), styleHeader(), TemplateColumn, TemplateSpec (+6 more)

### Community 95 - "price-list-import.tsx"
Cohesion: 0.16
Nodes (15): GET(), AddSkuDialog(), DownloadTemplateLink(), EMPTY_FORM, FlexibilityHint(), ImportPriceListSheet(), SHORT_LABEL, showValue() (+7 more)

### Community 96 - "marketplaces.ts"
Cohesion: 0.24
Nodes (14): cellText(), ImportColumn, ImportField, normalize(), Parsed, parseFlexibility(), parseMoney(), parsePcs() (+6 more)

### Community 97 - "partners.ts"
Cohesion: 0.12
Nodes (33): distributeKeywords(), GenerateForm(), padBrandAsins(), readDraft(), shuffle(), AdsBulkGeneratorPage(), Step, Block (+25 more)

### Community 98 - "trends-view.tsx"
Cohesion: 0.22
Nodes (15): FactoryDialog(), QuoteDialog(), QuoteForm(), WIDE_FIELDS, Column, FactoryCard(), importedSpan(), QuoteTable() (+7 more)

### Community 99 - "permissions.ts"
Cohesion: 0.24
Nodes (12): Home(), FIXED_HREFS, FIXED_LANDING_PAGES, navItemForPath(), resolveLandingPath(), ALL_ITEM_IDS, getMyLandingPath(), landingPathFor() (+4 more)

### Community 100 - "task-form-dialog.tsx"
Cohesion: 0.30
Nodes (11): ManageAccessDialog(), TaskFormDialog(), WEEKDAY_FULL, WEEKDAY_SHORT, getCalendarMembers(), getStaffDirectory(), MONTH_WEEK_OPTIONS, describeRecurrence() (+3 more)

### Community 101 - "chart.tsx"
Cohesion: 0.24
Nodes (10): ChartContext, ChartContextProps, ChartLegendContent(), ChartTooltipContent(), getPayloadConfigFromPayload(), INITIAL_DIMENSION, THEMES, TooltipNameType (+2 more)

### Community 102 - "getMailImage"
Cohesion: 0.20
Nodes (10): GET(), STATUS, cachedRecentEnvelopes(), findSentMailbox(), getMailImage(), getRepliedUidsImpl(), getTitanRepliedUids(), getYahooRepliedUids() (+2 more)

### Community 103 - "use-persisted-state.ts"
Cohesion: 0.24
Nodes (13): SourcingProductInput, SourcingRef, cellText(), normalizeHeader(), parseLinkCell(), parsePriority(), parseSourcingMatrix(), requestKey() (+5 more)

### Community 104 - "LaLaGreen Automation Portal — Developer Guide"
Cohesion: 0.18
Nodes (10): Architecture, Default page (`staff.default_page`), graphify, Internationalization (English / 中文), Key Conventions, Key File Reference, LaLaGreen Automation Portal — Developer Guide, Page Header Component (+2 more)

### Community 105 - "price-change-plans.ts"
Cohesion: 0.33
Nodes (10): applyManualStep(), cancelPricePlans(), createBulkPricePlans(), createPricePlan(), listPricePlans(), PriceType, requirePageEdit(), requirePlanAccess() (+2 more)

### Community 106 - "Auth System"
Cohesion: 0.22
Nodes (9): Adding a new staff member, Amazon Advertising API (Sponsored Brands Upload → "Upload to Amazon"), Auth System, Environment variables, How it works, Login flow, Page access levels (view-only vs edit), Public routes (no auth required) (+1 more)

### Community 107 - "nav.tsx"
Cohesion: 0.39
Nodes (8): localizeNavGroup(), localizeNavItem(), NAV_TEXT_KEYS, NavText(), useSubgroupLabel(), Translator, NavGroup, NavSubgroup

### Community 108 - "sourcing-template.ts"
Cohesion: 0.42
Nodes (8): SOURCING_IMPORT_COLUMNS, buildSourcingTemplate(), EXAMPLE_ROWS, fill(), headerLabel(), PRIORITY_HELP, RULES, styleHeader()

### Community 109 - "layout.tsx"
Cohesion: 0.32
Nodes (5): PortalLayout(), DashboardLink(), Sidebar(), Topbar(), PermissionSet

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
- **28 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `cn()` connect `page-header.tsx` to `calendar.ts`, `Sponsored Brands Upload - Campaign Data`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `sp-api.ts`, `page.tsx`, `build.ts`, `tabs.tsx`, `page-header.tsx`, `skeleton.tsx`, `fba-fee-tracker.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `session.ts`, `fba-fee-tracker-constants.ts`, `nav.ts`, `marketplaces.ts`, `page.tsx`, `dashboard-access-grid.tsx`, `marketplaces.ts`, `alert-change.tsx`, `layout.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `task-form-dialog.tsx`, `fba-fee-calculator.ts`, `nav.tsx`, `devDependencies`, `CalendarSummary`, `package.json`, `listing-table.tsx`, `shared.tsx`, `price-list-import.tsx`, `partners.ts`, `trends-view.tsx`, `task-form-dialog.tsx`, `chart.tsx`, `layout.tsx`?**
  _High betweenness centrality (0.150) - this node is a cross-community bridge._
- **Why does `getSession()` connect `task-form-dialog.tsx` to `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `build.ts`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `server.ts`, `fba-fee-calculator.ts`, `getStaffDirectory`, `page.tsx`, `page.tsx`, `layout.tsx`, `listing-score.ts`, `staff-drilldown.tsx`, `nav.tsx`, `fba-fee-tracker-view.tsx`, `page-header.tsx`, `session.ts`, `page.tsx`, `devDependencies`, `price-change-plans.ts`, `package.json`, `nav.tsx`, `devDependencies`, `CalendarSummary`, `package.json`, `session.ts`, `listing-table.tsx`, `staff-drilldown.tsx`, `import-templates.ts`, `price-list-import.tsx`, `partners.ts`, `permissions.ts`, `task-form-dialog.tsx`, `getMailImage`, `price-change-plans.ts`, `layout.tsx`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Why does `createServiceClient()` connect `listing-score.ts` to `PPC Top-Up Automation`, `Auth & Staff Management`, `PPC Schedule AI Import`, `monday.com Dashboards — Comprehensive Reference`, `utils.ts`, `Sponsored Brands Bulk XLSX Builder`, `Root Layout`, `sp-api.ts`, `projects.ts`, `page-header.tsx`, `mail.ts`, `buildVideoBulk.ts`, `product-block.tsx`, `fba-fee-calculator.ts`, `getStaffDirectory`, `page.tsx`, `page.tsx`, `layout.tsx`, `nav.tsx`, `pricing-update.ts`, `fba-fee-tracker-view.tsx`, `task-form-dialog.tsx`, `page.tsx`, `nav.tsx`, `devDependencies`, `CalendarSummary`, `listing-table.tsx`, `shared.tsx`, `partners.ts`, `price-change-plans.ts`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **What connects `StaffMember`, `EMPTY_ACCESS`, `SCOPE_CURRENCY` to the rest of the system?**
  _470 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `PPC Top-Up Automation` be split into smaller, more focused modules?**
  _Cohesion score 0.05232106815711846 - nodes in this community are weakly interconnected._
- **Should `Auth & Staff Management` be split into smaller, more focused modules?**
  _Cohesion score 0.14404223227752638 - nodes in this community are weakly interconnected._
- **Should `Package Dependencies (package.json)` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._